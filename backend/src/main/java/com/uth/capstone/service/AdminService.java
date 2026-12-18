package com.uth.capstone.service;

import com.uth.capstone.dto.request.ModeratePostRequest;
import com.uth.capstone.dto.response.AdminStatisticsResponse;
import com.uth.capstone.dto.response.ClaimResponse;
import com.uth.capstone.dto.response.PostResponse;
import com.uth.capstone.dto.response.UserResponse;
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
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;

/**
 * Service Quản trị viên / Đội Bảo vệ / Phòng CTSV — truy vấn & tổng hợp 100% từ dữ liệu thực trong MariaDB.
 */
@Service
@RequiredArgsConstructor
public class AdminService {

    private static final Set<Role> STAFF_ADMIN_ROLES = EnumSet.of(Role.ADMIN, Role.SECURITY, Role.SAC);

    private final ItemPostRepository itemPostRepository;
    private final ClaimRequestRepository claimRequestRepository;
    private final UserRepository userRepository;
    private final PostService postService;
    private final ClaimService claimService;

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPostsForModeration() {
        return itemPostRepository.findAllWithDetailsOrderByCreatedAtDesc()
                .stream()
                .map(postService::toPublicPostResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getPendingPosts() {
        return itemPostRepository.findAllWithDetailsOrderByCreatedAtDesc()
                .stream()
                .filter(p -> p.getStatus() == PostStatus.PENDING)
                .map(postService::toPublicPostResponse)
                .toList();
    }

    @Transactional
    public PostResponse moderatePost(Integer postId, ModeratePostRequest request) {
        ItemPost post = itemPostRepository.findWithDetailsByPostId(postId)
                .orElseThrow(() -> new AppException(ErrorCode.POST_NOT_FOUND));

        if (post.getStatus() != PostStatus.PENDING) {
            throw new AppException(ErrorCode.POST_NOT_PENDING);
        }

        String decision = request.getDecision().trim().toUpperCase(Locale.ROOT);
        if ("APPROVED".equals(decision)) {
            post.setStatus(PostStatus.APPROVED);
        } else if ("REJECTED".equals(decision)) {
            if (!StringUtils.hasText(request.getReason())) {
                throw new AppException(ErrorCode.REJECT_REASON_REQUIRED);
            }
            post.setStatus(PostStatus.REJECTED);
            String desc = post.getDescription() != null ? post.getDescription() : "";
            int idx = desc.indexOf(PostService.REJECT_REASON_MARKER);
            if (idx >= 0) {
                desc = desc.substring(0, idx);
            }
            post.setDescription(desc + PostService.REJECT_REASON_MARKER + request.getReason().trim());
        } else {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        return postService.toPublicPostResponse(itemPostRepository.save(post));
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getDisputedAndStorageClaims() {
        return claimRequestRepository.findAllWithDetailsOrderByClaimIdDesc()
                .stream()
                .filter(c -> {
                    boolean escalated = claimService.isEscalated(c);
                    boolean isStoragePost = c.getPost() != null
                            && c.getPost().getUser() != null
                            && c.getPost().getUser().getRole() != null
                            && STAFF_ADMIN_ROLES.contains(c.getPost().getUser().getRole());
                    return escalated || isStoragePost;
                })
                .map(claimService::toClaimResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.ASC, "userId"))
                .stream()
                .map(this::toUserResponse)
                .toList();
    }

    @Transactional
    public UserResponse updateUserStatus(Integer userId, UserStatus status) {
        CustomUserDetails actor = getCurrentUserDetails();
        if (actor.getUserId().equals(userId)) {
            throw new AppException(ErrorCode.CANNOT_LOCK_SELF);
        }

        User target = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
        target.setStatus(status);
        return toUserResponse(userRepository.save(target));
    }

    @Transactional
    public UserResponse updateUserRole(Integer userId, Role role) {
        CustomUserDetails actor = getCurrentUserDetails();
        if (actor.getUserId().equals(userId) && role != Role.ADMIN) {
            throw new AppException(ErrorCode.CANNOT_LOCK_SELF);
        }

        User target = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
        target.setRole(role);
        return toUserResponse(userRepository.save(target));
    }

    /**
     * Tính toán thống kê & điểm nóng hoàn toàn từ bảng ItemPost và ClaimRequest thực trong MariaDB.
     * Tuân thủ BR-RPT-01: loại trừ bài PENDING và REJECTED khỏi tỷ lệ hoàn trả & điểm nóng.
     */
    @Transactional(readOnly = true)
    public AdminStatisticsResponse getStatistics(int month, int year) {
        int safeMonth = Math.min(12, Math.max(1, month));
        int safeYear = year > 2000 ? year : LocalDateTime.now().getYear();
        YearMonth selectedYm = YearMonth.of(safeYear, safeMonth);

        List<ItemPost> allPosts = itemPostRepository.findAllWithDetailsOrderByCreatedAtDesc();
        List<ClaimRequest> allClaims = claimRequestRepository.findAllWithDetailsOrderByClaimIdDesc();

        // BR-RPT-01: Chỉ tính bài đã duyệt / hoàn trả / lưu trữ (loại trừ PENDING & REJECTED)
        List<ItemPost> validPosts = allPosts.stream()
                .filter(p -> p.getStatus() != PostStatus.PENDING && p.getStatus() != PostStatus.REJECTED)
                .toList();

        long totalApprovedPosts = validPosts.size();
        long totalLostPosts = validPosts.stream().filter(p -> p.getItemType() == ItemType.LOST).count();
        long totalFoundPosts = validPosts.stream().filter(p -> p.getItemType() == ItemType.FOUND).count();
        long totalReturnedPosts = validPosts.stream()
                .filter(p -> p.getStatus() == PostStatus.RESOLVED || p.getStatus() == PostStatus.CLAIMED)
                .count();
        long pendingModerationCount = allPosts.stream()
                .filter(p -> p.getStatus() == PostStatus.PENDING)
                .count();
        long disputedClaimsCount = allClaims.stream()
                .filter(c -> c.getStatus() == ClaimStatus.SUBMITTED && claimService.isEscalated(c))
                .count();

        int returnRatePercent = totalApprovedPosts > 0
                ? (int) Math.round((totalReturnedPosts * 100.0) / totalApprovedPosts)
                : 0;

        // Xu hướng 6 tháng kết thúc tại (month, year) từ dữ liệu CreatedAt thực
        List<AdminStatisticsResponse.MonthlyStatPoint> monthlyTrend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = selectedYm.minusMonths(i);
            List<ItemPost> monthPosts = validPosts.stream()
                    .filter(p -> p.getCreatedAt() != null && YearMonth.from(p.getCreatedAt()).equals(ym))
                    .toList();

            long mLost = monthPosts.stream().filter(p -> p.getItemType() == ItemType.LOST).count();
            long mFound = monthPosts.stream().filter(p -> p.getItemType() == ItemType.FOUND).count();
            long mReturned = monthPosts.stream()
                    .filter(p -> p.getStatus() == PostStatus.RESOLVED || p.getStatus() == PostStatus.CLAIMED)
                    .count();
            int mRate = monthPosts.isEmpty()
                    ? 0
                    : (int) Math.round((mReturned * 100.0) / monthPosts.size());

            monthlyTrend.add(AdminStatisticsResponse.MonthlyStatPoint.builder()
                    .month("T" + ym.getMonthValue())
                    .lostCount(mLost)
                    .foundCount(mFound)
                    .returnedCount(mReturned)
                    .returnRate(mRate)
                    .build());
        }

        // Top điểm nóng thất lạc từ dữ liệu thực (gom nhóm theo Location)
        Map<Integer, long[]> locCounters = new LinkedHashMap<>();
        Map<Integer, Location> locInfoMap = new HashMap<>();
        for (ItemPost p : validPosts) {
            Location loc = p.getLocation();
            if (loc == null || loc.getLocationId() == null) continue;
            locInfoMap.putIfAbsent(loc.getLocationId(), loc);
            long[] counts = locCounters.computeIfAbsent(loc.getLocationId(), k -> new long[2]);
            counts[0] += 1; // tổng vụ ghi nhận hợp lệ tại vị trí
            if (p.getStatus() == PostStatus.RESOLVED || p.getStatus() == PostStatus.CLAIMED) {
                counts[1] += 1;
            }
        }

        List<AdminStatisticsResponse.HotspotItem> hotspots = locCounters.entrySet().stream()
                .map(entry -> {
                    Location loc = locInfoMap.get(entry.getKey());
                    return AdminStatisticsResponse.HotspotItem.builder()
                            .locationId(loc.getLocationId())
                            .buildingName(loc.getBuildingName())
                            .roomZone(loc.getRoomZone())
                            .lostCount(entry.getValue()[0])
                            .returnedCount(entry.getValue()[1])
                            .build();
                })
                .sorted(Comparator.comparingLong(AdminStatisticsResponse.HotspotItem::getLostCount).reversed())
                .limit(10)
                .toList();

        return AdminStatisticsResponse.builder()
                .month(safeMonth)
                .year(safeYear)
                .totalApprovedPosts(totalApprovedPosts)
                .totalLostPosts(totalLostPosts)
                .totalFoundPosts(totalFoundPosts)
                .totalReturnedPosts(totalReturnedPosts)
                .pendingModerationCount(pendingModerationCount)
                .disputedClaimsCount(disputedClaimsCount)
                .returnRatePercent(returnRatePercent)
                .monthlyTrend(monthlyTrend)
                .hotspots(hotspots)
                .build();
    }

    private UserResponse toUserResponse(User u) {
        return UserResponse.builder()
                .userId(u.getUserId())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .studentId(u.getStudentId())
                .phoneNumber(u.getPhoneNumber())
                .role(u.getRole())
                .status(u.getStatus())
                .build();
    }

    private CustomUserDetails getCurrentUserDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return userDetails;
    }
}
