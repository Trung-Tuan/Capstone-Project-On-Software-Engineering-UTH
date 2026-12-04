package com.uth.capstone.service;

import com.uth.capstone.dto.request.CreateClaimRequest;
import com.uth.capstone.dto.request.ProcessClaimRequest;
import com.uth.capstone.dto.response.ClaimResponse;
import com.uth.capstone.dto.response.UserResponse;
import com.uth.capstone.entity.ClaimRequest;
import com.uth.capstone.entity.ItemPost;
import com.uth.capstone.entity.User;
import com.uth.capstone.enums.ClaimStatus;
import com.uth.capstone.enums.PostStatus;
import com.uth.capstone.enums.Role;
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

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimService {

    private final ClaimRequestRepository claimRequestRepository;
    private final ItemPostRepository itemPostRepository;
    private final UserRepository userRepository;

    @Transactional
    public ClaimResponse createClaim(Integer postId, CreateClaimRequest request) {
        User currentUser = getCurrentUserEntity();

        ItemPost post = itemPostRepository.findById(postId)
                .orElseThrow(() -> new AppException(ErrorCode.POST_NOT_FOUND));

        if (post.getUser().getUserId().equals(currentUser.getUserId())) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        if (post.getStatus() == PostStatus.RESOLVED || post.getStatus() == PostStatus.CLAIMED || post.getStatus() == PostStatus.REJECTED || post.getStatus() == PostStatus.EXPIRED) {
            throw new AppException(ErrorCode.POST_ALREADY_CLOSED);
        }

        ClaimRequest claim = ClaimRequest.builder()
                .post(post)
                .claimant(currentUser)
                .proofDescription(request.getProofDescription().trim())
                .proofAttachmentUrl(request.getProofAttachmentUrl())
                .status(ClaimStatus.SUBMITTED)
                .createdAt(LocalDateTime.now())
                .build();

        ClaimRequest saved = claimRequestRepository.save(claim);
        return mapToResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getMyClaims() {
        User currentUser = getCurrentUserEntity();
        List<ClaimRequest> claims = claimRequestRepository.findByClaimant_UserIdOrderByCreatedAtDesc(currentUser.getUserId());
        return claims.stream()
                .map(c -> mapToResponse(c, c.getStatus() == ClaimStatus.ACCEPTED))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getClaimsForPost(Integer postId) {
        User currentUser = getCurrentUserEntity();
        ItemPost post = itemPostRepository.findById(postId)
                .orElseThrow(() -> new AppException(ErrorCode.POST_NOT_FOUND));

        boolean isAuthor = post.getUser().getUserId().equals(currentUser.getUserId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.SECURITY || currentUser.getRole() == Role.SAC;

        if (!isAuthor && !isAdmin) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        List<ClaimRequest> claims = claimRequestRepository.findByPost_PostIdOrderByCreatedAtDesc(postId);
        return claims.stream().map(c -> mapToResponse(c, true)).toList();
    }

    @Transactional
    public ClaimResponse processClaim(Integer claimId, ProcessClaimRequest request) {
        User currentUser = getCurrentUserEntity();
        ClaimRequest claim = claimRequestRepository.findWithDetailsByClaimId(claimId)
                .orElseThrow(() -> new AppException(ErrorCode.RESOURCE_NOT_FOUND));

        ItemPost post = claim.getPost();
        boolean isAuthor = post.getUser().getUserId().equals(currentUser.getUserId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.SECURITY || currentUser.getRole() == Role.SAC;

        if (!isAuthor && !isAdmin) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        claim.setStatus(request.getStatus());
        claim.setProcessedAt(LocalDateTime.now());

        if (request.getStatus() == ClaimStatus.ACCEPTED) {
            post.setStatus(PostStatus.CLAIMED);
            itemPostRepository.save(post);
        }

        ClaimRequest updated = claimRequestRepository.save(claim);
        return mapToResponse(updated, true);
    }

    private User getCurrentUserEntity() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return userRepository.findById(userDetails.getUserId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
    }

    private ClaimResponse mapToResponse(ClaimRequest claim, boolean includeContact) {
        User claimant = claim.getClaimant();
        User postAuthor = claim.getPost().getUser();

        UserResponse claimantDto = UserResponse.builder()
                .userId(claimant.getUserId())
                .fullName(claimant.getFullName())
                .email(claimant.getEmail())
                .studentId(claimant.getStudentId())
                .role(claimant.getRole())
                .status(claimant.getStatus())
                .phoneNumber(includeContact ? claimant.getPhoneNumber() : null)
                .build();

        return ClaimResponse.builder()
                .claimId(claim.getClaimId())
                .postId(claim.getPost().getPostId())
                .postTitle(claim.getPost().getTitle())
                .postItemType(claim.getPost().getItemType())
                .claimant(claimantDto)
                .proofDescription(claim.getProofDescription())
                .proofAttachmentUrl(claim.getProofAttachmentUrl())
                .status(claim.getStatus())
                .processedAt(claim.getProcessedAt())
                .createdAt(claim.getCreatedAt())
                .contactPhone(includeContact ? postAuthor.getPhoneNumber() : null)
                .contactEmail(includeContact ? postAuthor.getEmail() : null)
                .build();
    }
}
