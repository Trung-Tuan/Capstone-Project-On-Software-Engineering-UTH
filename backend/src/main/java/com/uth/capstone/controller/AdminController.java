package com.uth.capstone.controller;

import com.uth.capstone.dto.request.ModeratePostRequest;
import com.uth.capstone.dto.request.UpdateUserRoleRequest;
import com.uth.capstone.dto.request.UpdateUserStatusRequest;
import com.uth.capstone.dto.response.AdminStatisticsResponse;
import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.dto.response.ClaimResponse;
import com.uth.capstone.dto.response.PostResponse;
import com.uth.capstone.dto.response.UserResponse;
import com.uth.capstone.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Controller Cổng Quản trị (ADMIN / SECURITY / SAC) thao tác trực tiếp trên CSDL MariaDB/MySQL.
 */
@RestController
@RequestMapping({"/api/admin", "/admin"})
@RequiredArgsConstructor
@Tag(name = "Admin", description = "API Kiểm duyệt, Giải quyết tranh chấp, Quản trị người dùng và Báo cáo thống kê")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/posts")
    @Operation(summary = "Danh sách toàn bộ bài đăng phục vụ kiểm duyệt & quản lý kho")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getAllPosts() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllPostsForModeration()));
    }

    @GetMapping("/posts/pending")
    @Operation(summary = "Danh sách bài đăng đang chờ kiểm duyệt (PENDING)")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPendingPosts() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getPendingPosts()));
    }

    @PatchMapping("/posts/{postId}/moderation")
    @Operation(summary = "Phê duyệt (APPROVED) hoặc Từ chối (REJECTED + lý do) bài đăng")
    public ResponseEntity<ApiResponse<PostResponse>> moderatePost(
            @PathVariable("postId") Integer postId,
            @Valid @RequestBody ModeratePostRequest request
    ) {
        PostResponse result = adminService.moderatePost(postId, request);
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật kết quả kiểm duyệt", result));
    }

    @GetMapping("/claims")
    @Operation(summary = "Danh sách Claim tranh chấp hoặc thuộc đồ lưu kho trường")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getDisputedClaims() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getDisputedAndStorageClaims()));
    }

    @GetMapping("/users")
    @Operation(summary = "Danh sách toàn bộ người dùng từ bảng User")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers()));
    }

    @PatchMapping("/users/{userId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Khóa (LOCKED) hoặc Mở khóa (ACTIVE) tài khoản người dùng (chỉ ADMIN)")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserStatus(
            @PathVariable("userId") Integer userId,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        UserResponse updated = adminService.updateUserStatus(userId, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật trạng thái tài khoản", updated));
    }

    @PatchMapping("/users/{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Phân vai trò người dùng (chỉ ADMIN)")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserRole(
            @PathVariable("userId") Integer userId,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        UserResponse updated = adminService.updateUserRole(userId, request.getRole());
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật vai trò người dùng", updated));
    }

    @GetMapping("/statistics")
    @Operation(summary = "Báo cáo thống kê & điểm nóng thất lạc UTH tính từ dữ liệu thực trong CSDL")
    public ResponseEntity<ApiResponse<AdminStatisticsResponse>> getStatistics(
            @RequestParam(name = "month", required = false) Integer month,
            @RequestParam(name = "year", required = false) Integer year
    ) {
        LocalDate now = LocalDate.now();
        int m = month != null ? month : now.getMonthValue();
        int y = year != null ? year : now.getYear();
        return ResponseEntity.ok(ApiResponse.success(adminService.getStatistics(m, y)));
    }
}
