package com.uth.capstone.controller;

import com.uth.capstone.dto.request.CreateClaimRequest;
import com.uth.capstone.dto.request.ProcessClaimRequest;
import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.dto.response.ClaimResponse;
import com.uth.capstone.service.ClaimService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller quản lý quy trình gửi và xử lý yêu cầu xác minh nhận lại đồ (ClaimRequest).
 */
@RestController
@RequestMapping({"/api", ""})
@RequiredArgsConstructor
@Tag(name = "Claims", description = "API Quản lý quy trình gửi và xử lý yêu cầu xác minh nhận lại đồ (Claim)")
public class ClaimController {

    private final ClaimService claimService;

    @PostMapping("/posts/{postId}/claims")
    @Operation(summary = "Gửi yêu cầu xác minh nhận lại đồ cho một bài đăng")
    public ResponseEntity<ApiResponse<ClaimResponse>> submitClaim(
            @PathVariable("postId") Integer postId,
            @Valid @RequestBody CreateClaimRequest request
    ) {
        ClaimResponse claim = claimService.createClaim(postId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Gửi yêu cầu nhận lại đồ thành công", claim));
    }

    @GetMapping("/claims/me")
    @Operation(summary = "Lấy danh sách các yêu cầu nhận đồ của người dùng hiện tại")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getMyClaims() {
        List<ClaimResponse> claims = claimService.getMyClaims();
        return ResponseEntity.ok(ApiResponse.success(claims));
    }

    @GetMapping("/posts/{postId}/claims")
    @Operation(summary = "Lấy danh sách các yêu cầu nhận đồ gửi tới bài đăng (chỉ tác giả bài đăng hoặc Admin)")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getClaimsForPost(
            @PathVariable("postId") Integer postId
    ) {
        List<ClaimResponse> claims = claimService.getClaimsForPost(postId);
        return ResponseEntity.ok(ApiResponse.success(claims));
    }

    @PatchMapping("/claims/{claimId}")
    @Operation(summary = "Xử lý duyệt hoặc từ chối yêu cầu nhận đồ (ACCEPTED hoặc REJECTED)")
    public ResponseEntity<ApiResponse<ClaimResponse>> processClaim(
            @PathVariable("claimId") Integer claimId,
            @Valid @RequestBody ProcessClaimRequest request
    ) {
        ClaimResponse claim = claimService.processClaim(claimId, request);
        String message = request.getStatus().name().equals("ACCEPTED")
                ? "Đã chấp thuận yêu cầu nhận lại đồ và mở khóa thông tin liên hệ"
                : "Đã từ chối yêu cầu nhận lại đồ";
        return ResponseEntity.ok(ApiResponse.success(message, claim));
    }
}
