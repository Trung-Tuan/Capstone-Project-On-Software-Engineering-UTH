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
 * Controller xử lý yêu cầu xác minh & nhận lại đồ (ClaimRequest).
 */
@RestController
@RequiredArgsConstructor
@Tag(name = "Claims", description = "API Gửi và Xét duyệt yêu cầu xác minh nhận lại đồ")
public class ClaimController {

    private final ClaimService claimService;

    @PostMapping({"/api/posts/{postId}/claims", "/posts/{postId}/claims"})
    @Operation(summary = "Gửi yêu cầu nhận đồ cho bài đăng Nhặt được (FOUND)")
    public ResponseEntity<ApiResponse<ClaimResponse>> createClaim(
            @PathVariable("postId") Integer postId,
            @Valid @RequestBody CreateClaimRequest request
    ) {
        ClaimResponse created = claimService.createClaim(postId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đã gửi yêu cầu xác minh nhận đồ", created));
    }

    @GetMapping({"/api/claims/me", "/claims/me"})
    @Operation(summary = "Danh sách yêu cầu nhận đồ tôi đã gửi")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getMySubmittedClaims() {
        return ResponseEntity.ok(ApiResponse.success(claimService.getMySubmittedClaims()));
    }

    @GetMapping({"/api/claims/incoming", "/claims/incoming"})
    @Operation(summary = "Danh sách yêu cầu nhận đồ gửi đến các bài đăng của tôi")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getIncomingClaims() {
        return ResponseEntity.ok(ApiResponse.success(claimService.getIncomingClaims()));
    }

    @PatchMapping({"/api/claims/{claimId}", "/claims/{claimId}"})
    @Operation(summary = "Xử lý yêu cầu nhận đồ (ACCEPTED / REJECTED / ESCALATE)")
    public ResponseEntity<ApiResponse<ClaimResponse>> processClaim(
            @PathVariable("claimId") Integer claimId,
            @Valid @RequestBody ProcessClaimRequest request
    ) {
        ClaimResponse updated = claimService.processClaim(claimId, request);
        return ResponseEntity.ok(ApiResponse.success("Đã xử lý yêu cầu nhận đồ", updated));
    }
}
