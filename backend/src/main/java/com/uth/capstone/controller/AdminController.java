package com.uth.capstone.controller;

import com.uth.capstone.dto.request.ModerationRequest;
import com.uth.capstone.dto.request.UpdateUserStatusRequest;
import com.uth.capstone.dto.response.AdminDashboardResponse;
import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.dto.response.PostResponse;
import com.uth.capstone.dto.response.UserResponse;
import com.uth.capstone.entity.ItemPost;
import com.uth.capstone.entity.User;
import com.uth.capstone.enums.PostStatus;
import com.uth.capstone.exception.AppException;
import com.uth.capstone.exception.ErrorCode;
import com.uth.capstone.repository.ItemPostRepository;
import com.uth.capstone.repository.UserRepository;
import com.uth.capstone.service.PostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller quản trị và kiểm duyệt bài viết, tài khoản người dùng và thống kê hệ thống.
 */
@RestController
@RequestMapping({"/api/admin", "/admin"})
@RequiredArgsConstructor
@Tag(name = "Admin", description = "API Quản trị hệ thống, Kiểm duyệt bài đăng và Quản lý người dùng")
public class AdminController {

    private final ItemPostRepository itemPostRepository;
    private final UserRepository userRepository;
    private final PostService postService;

    @GetMapping("/dashboard")
    @Operation(summary = "Lấy số liệu thống kê tổng quan hệ thống")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboardStats() {
        long totalPosts = itemPostRepository.count();
        long returnedItems = itemPostRepository.findAll().stream()
                .filter(p -> p.getStatus() == PostStatus.RESOLVED || p.getStatus() == PostStatus.CLAIMED)
                .count();
        long totalUsers = userRepository.count();
        long pendingPosts = itemPostRepository.findAll().stream()
                .filter(p -> p.getStatus() == PostStatus.PENDING)
                .count();

        AdminDashboardResponse stats = AdminDashboardResponse.builder()
                .totalPosts(totalPosts)
                .returnedItems(returnedItems)
                .totalUsers(totalUsers)
                .pendingPosts(pendingPosts)
                .build();

        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/posts/pending")
    @Operation(summary = "Lấy danh sách các bài đăng đang chờ kiểm duyệt (PENDING)")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getPendingPosts() {
        List<ItemPost> pendingList = itemPostRepository.findAll().stream()
                .filter(p -> p.getStatus() == PostStatus.PENDING)
                .toList();

        List<PostResponse> responses = pendingList.stream()
                .map(postService::toPublicPostResponse)
                .toList();

        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @PatchMapping("/posts/{id}/moderation")
    @Transactional
    @Operation(summary = "Kiểm duyệt bài đăng (Duyệt: APPROVED hoặc Từ chối: REJECTED)")
    public ResponseEntity<ApiResponse<PostResponse>> moderatePost(
            @PathVariable("id") Integer id,
            @Valid @RequestBody ModerationRequest request
    ) {
        ItemPost post = itemPostRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.POST_NOT_FOUND));

        post.setStatus(request.getStatus());
        ItemPost saved = itemPostRepository.save(post);

        String message = request.getStatus() == PostStatus.APPROVED
                ? "Duyệt bài đăng thành công"
                : "Đã từ chối bài đăng";

        return ResponseEntity.ok(ApiResponse.success(message, postService.toPublicPostResponse(saved)));
    }

    @GetMapping("/users")
    @Operation(summary = "Lấy danh sách toàn bộ người dùng trong hệ thống")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<User> users = userRepository.findAll();
        List<UserResponse> responses = users.stream()
                .map(u -> UserResponse.builder()
                        .userId(u.getUserId())
                        .email(u.getEmail())
                        .fullName(u.getFullName())
                        .studentId(u.getStudentId())
                        .phoneNumber(u.getPhoneNumber())
                        .role(u.getRole())
                        .status(u.getStatus())
                        .build())
                .toList();

        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @PatchMapping("/users/{id}/status")
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Khóa hoặc Mở khóa tài khoản người dùng (ACTIVE hoặc LOCKED)")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserStatus(
            @PathVariable("id") Integer id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        user.setStatus(request.getStatus());
        User saved = userRepository.save(user);

        UserResponse response = UserResponse.builder()
                .userId(saved.getUserId())
                .email(saved.getEmail())
                .fullName(saved.getFullName())
                .studentId(saved.getStudentId())
                .phoneNumber(saved.getPhoneNumber())
                .role(saved.getRole())
                .status(saved.getStatus())
                .build();

        String message = request.getStatus() == com.uth.capstone.enums.UserStatus.ACTIVE
                ? "Mở khóa tài khoản người dùng thành công"
                : "Đã khóa tài khoản người dùng";

        return ResponseEntity.ok(ApiResponse.success(message, response));
    }
}
