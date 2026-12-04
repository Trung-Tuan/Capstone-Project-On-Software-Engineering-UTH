package com.uth.capstone.controller;

import com.uth.capstone.dto.request.UpdateProfileRequest;
import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.dto.response.UserResponse;
import com.uth.capstone.entity.User;
import com.uth.capstone.exception.AppException;
import com.uth.capstone.exception.ErrorCode;
import com.uth.capstone.repository.UserRepository;
import com.uth.capstone.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

/**
 * Controller quản lý hồ sơ cá nhân của người dùng.
 */
@RestController
@RequestMapping({"/api/profile", "/profile"})
@RequiredArgsConstructor
@Tag(name = "User Profile", description = "API Xem và Cập nhật hồ sơ cá nhân người dùng")
public class UserController {

    private final UserRepository userRepository;

    @GetMapping
    @Operation(summary = "Lấy thông tin hồ sơ người dùng hiện tại")
    public ResponseEntity<ApiResponse<UserResponse>> getProfile() {
        User user = getCurrentUserEntity();
        return ResponseEntity.ok(ApiResponse.success(toResponse(user)));
    }

    @PutMapping
    @Transactional
    @Operation(summary = "Cập nhật thông tin hồ sơ (Họ tên, SĐT, MSSV)")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        User user = getCurrentUserEntity();
        user.setFullName(request.getFullName().trim());
        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber().trim());
        }
        if (request.getStudentId() != null) {
            user.setStudentId(request.getStudentId().trim());
        }
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật hồ sơ thành công", toResponse(saved)));
    }

    private User getCurrentUserEntity() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof CustomUserDetails userDetails)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return userRepository.findById(userDetails.getUserId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .userId(user.getUserId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .studentId(user.getStudentId())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}
