package com.uth.capstone.service;

import com.uth.capstone.dto.request.CreateClaimRequest;
import com.uth.capstone.dto.request.ProcessClaimRequest;
import com.uth.capstone.dto.response.ClaimResponse;
import com.uth.capstone.entity.ClaimRequest;
import com.uth.capstone.entity.ItemPost;
import com.uth.capstone.entity.Location;
import com.uth.capstone.entity.User;
import com.uth.capstone.enums.ClaimStatus;
import com.uth.capstone.enums.ItemType;
import com.uth.capstone.enums.PostStatus;
import com.uth.capstone.enums.Role;
import com.uth.capstone.enums.UserStatus;
import com.uth.capstone.exception.AppException;
import com.uth.capstone.exception.ErrorCode;
import com.uth.capstone.repository.ClaimRequestRepository;
import com.uth.capstone.repository.ItemPostRepository;
import com.uth.capstone.repository.UserRepository;
import com.uth.capstone.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Service xử lý nghiệp vụ Xác minh & Nhận lại đồ (ClaimRequest) trực tiếp trên CSDL MariaDB/MySQL.
 */
@Service
@RequiredArgsConstructor
public class ClaimService {

    public static final String ESCALATION_MARKER = "\n\n[ESCALATED_TO_ADMIN]: ";

    private static final Set<Role> ADMIN_ROLES = EnumSet.of(Role.ADMIN, Role.SECURITY, Role.SAC);

    private final ClaimRequestRepository claimRequestRepository;
    private final ItemPostRepository itemPostRepository;
    private final UserRepository userRepository;

    @Transactional
    public ClaimResponse createClaim(Integer postId, CreateClaimRequest request) {
        CustomUserDetails currentUser = getCurrentUserDetails();
        User claimant = userRepository.findById(currentUser.getUserId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (claimant.getStatus() == UserStatus.LOCKED) {
            throw new AppException(ErrorCode.USER_LOCKED);
        }

        ItemPost post = itemPostRepository.findWithDetailsByPostId(postId)
                .orElseThrow(() -> new AppException(ErrorCode.POST_NOT_FOUND));

        if (post.getItemType() != ItemType.FOUND || post.getStatus() != PostStatus.APPROVED) {
            throw new AppException(ErrorCode.CLAIM_NOT_ALLOWED);
        }

        if (post.getUser() != null && post.getUser().getUserId().equals(claimant.getUserId())) {
            throw new AppException(ErrorCode.CLAIM_NOT_ALLOWED);
        }

        boolean alreadySubmitted = claimRequestRepository.existsByPostPostIdAndClaimantUserIdAndStatus(
                postId, claimant.getUserId(), ClaimStatus.SUBMITTED
        );
        if (alreadySubmitted) {
            throw new AppException(ErrorCode.DUPLICATE_CLAIM);
        }

        ClaimRequest entity = ClaimRequest.builder()
                .post(post)
                .claimant(claimant)
                .proofDescription(request.getProofDescription().trim())
                .proofAttachmentUrl(
                        StringUtils.hasText(request.getProofAttachmentUrl())
                                ? request.getProofAttachmentUrl().trim()
                                : null
                )
                .status(ClaimStatus.SUBMITTED)
                .build();

        ClaimRequest saved = claimRequestRepository.save(entity);
        return toClaimResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getMySubmittedClaims() {
        CustomUserDetails currentUser = getCurrentUserDetails();
        return claimRequestRepository.findAllByClaimantUserId(currentUser.getUserId())
                .stream()
                .map(this::toClaimResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getIncomingClaims() {
        CustomUserDetails currentUser = getCurrentUserDetails();
        return claimRequestRepository.findAllByPostAuthorUserId(currentUser.getUserId())
                .stream()
                .map(this::toClaimResponse)
                .toList();
    }

    @Transactional
    public ClaimResponse processClaim(Integer claimId, ProcessClaimRequest request) {
        CustomUserDetails currentUser = getCurrentUserDetails();
        User actor = userRepository.findById(currentUser.getUserId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        ClaimRequest claim = claimRequestRepository.findWithDetailsByClaimId(claimId)
                .orElseThrow(() -> new AppException(ErrorCode.CLAIM_NOT_FOUND));

        ItemPost post = claim.getPost();
        boolean isAuthor = post.getUser() != null && post.getUser().getUserId().equals(actor.getUserId());
        boolean isAdmin = actor.getRole() != null && ADMIN_ROLES.contains(actor.getRole());

        if (!isAuthor && !isAdmin) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        if (claim.getStatus() != ClaimStatus.SUBMITTED) {
            throw new AppException(ErrorCode.CLAIM_ALREADY_PROCESSED);
        }

        String action = request.getAction().trim().toUpperCase(Locale.ROOT);
        LocalDateTime now = LocalDateTime.now();

        if ("ESCALATE".equals(action)) {
            String note = StringUtils.hasText(request.getEscalateNote())
                    ? request.getEscalateNote().trim()
                    : "Tác giả chuyển giao yêu cầu cho Đội Bảo vệ / Phòng CTSV hỗ trợ xác minh trực tiếp.";
            String baseDesc = stripEscalationMarker(claim.getProofDescription());
            claim.setProofDescription(baseDesc + ESCALATION_MARKER + note);
            return toClaimResponse(claimRequestRepository.save(claim));
        }

        if ("REJECTED".equals(action)) {
            claim.setStatus(ClaimStatus.REJECTED);
            claim.setProcessedAt(now);
            return toClaimResponse(claimRequestRepository.save(claim));
        }

        if ("ACCEPTED".equals(action)) {
            claim.setStatus(ClaimStatus.ACCEPTED);
            claim.setProcessedAt(now);
            claimRequestRepository.save(claim);

            // BR-CLM-03 & BR-CLM-04: Chuyển trạng thái bài đăng sang CLAIMED và tự động từ chối các Claim khác
            post.setStatus(PostStatus.CLAIMED);
            itemPostRepository.save(post);

            List<ClaimRequest> competing = claimRequestRepository.findByPostPostIdAndStatus(
                    post.getPostId(), ClaimStatus.SUBMITTED
            );
            for (ClaimRequest other : competing) {
                if (!other.getClaimId().equals(claimId)) {
                    other.setStatus(ClaimStatus.REJECTED);
                    other.setProcessedAt(now);
                    claimRequestRepository.save(other);
                }
            }

            return toClaimResponse(claim);
        }

        throw new AppException(ErrorCode.INVALID_REQUEST);
    }

    public ClaimResponse toClaimResponse(ClaimRequest claim) {
        ItemPost post = claim.getPost();
        User author = post.getUser();
        User claimant = claim.getClaimant();
        boolean unlocked = claim.getStatus() == ClaimStatus.ACCEPTED;

        String rawProof = claim.getProofDescription() != null ? claim.getProofDescription() : "";
        boolean escalated = rawProof.contains(ESCALATION_MARKER);
        String cleanProof = rawProof;
        String escalateNote = null;
        if (escalated) {
            int idx = rawProof.indexOf(ESCALATION_MARKER);
            cleanProof = rawProof.substring(0, idx);
            escalateNote = rawProof.substring(idx + ESCALATION_MARKER.length()).trim();
        }

        String postImageUrl = (post.getImages() != null && !post.getImages().isEmpty())
                ? post.getImages().get(0).getImageUrl()
                : null;

        return ClaimResponse.builder()
                .claimId(claim.getClaimId())
                .postId(post.getPostId())
                .postTitle(post.getTitle())
                .postItemType(post.getItemType())
                .postStatus(post.getStatus())
                .postLocationLabel(formatLocation(post.getLocation()))
                .postImageUrl(postImageUrl)
                .postAuthorId(author != null ? author.getUserId() : null)
                .postAuthorName(author != null ? author.getFullName() : "")
                .postAuthorEmail(author != null ? author.getEmail() : "")
                .postAuthorPhone(unlocked && author != null ? author.getPhoneNumber() : null)
                .claimantUserId(claimant != null ? claimant.getUserId() : null)
                .claimantName(claimant != null ? claimant.getFullName() : "")
                .claimantEmail(claimant != null ? claimant.getEmail() : "")
                .claimantStudentId(claimant != null ? claimant.getStudentId() : null)
                .claimantPhone(unlocked && claimant != null ? claimant.getPhoneNumber() : null)
                .proofDescription(cleanProof)
                .proofAttachmentUrl(claim.getProofAttachmentUrl())
                .status(claim.getStatus())
                .escalatedToAdmin(escalated)
                .escalateNote(escalateNote)
                .processedAt(claim.getProcessedAt())
                .createdAt(claim.getProcessedAt() != null ? claim.getProcessedAt() : post.getCreatedAt())
                .build();
    }

    public boolean isEscalated(ClaimRequest claim) {
        return claim.getProofDescription() != null
                && claim.getProofDescription().contains(ESCALATION_MARKER);
    }

    private String stripEscalationMarker(String text) {
        if (text == null) return "";
        int idx = text.indexOf(ESCALATION_MARKER);
        return idx >= 0 ? text.substring(0, idx) : text;
    }

    private String formatLocation(Location loc) {
        if (loc == null) return "Chưa rõ vị trí";
        StringBuilder sb = new StringBuilder();
        if (StringUtils.hasText(loc.getBuildingName())) sb.append(loc.getBuildingName());
        if (StringUtils.hasText(loc.getFloor())) {
            if (!sb.isEmpty()) sb.append(" • ");
            String floor = loc.getFloor().trim();
            if (floor.matches("^\\d+$")) {
                sb.append("Tầng ").append(floor);
            } else if ("trệt".equalsIgnoreCase(floor)) {
                sb.append("Tầng trệt");
            } else {
                sb.append(floor);
            }
        }
        if (StringUtils.hasText(loc.getRoomZone())) {
            if (!sb.isEmpty()) sb.append(" • ");
            sb.append(loc.getRoomZone());
        }
        return sb.toString();
    }

    private CustomUserDetails getCurrentUserDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return userDetails;
    }
}
