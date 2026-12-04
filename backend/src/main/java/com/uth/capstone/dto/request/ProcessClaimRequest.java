package com.uth.capstone.dto.request;

import com.uth.capstone.enums.ClaimStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

/**
 * DTO phê duyệt hoặc từ chối yêu cầu nhận đồ (PATCH /api/claims/{claimId}).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessClaimRequest {

    @NotNull(message = "Trạng thái xử lý không được để trống (ACCEPTED hoặc REJECTED)")
    private ClaimStatus status;
}
