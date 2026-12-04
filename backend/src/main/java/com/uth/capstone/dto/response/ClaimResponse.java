package com.uth.capstone.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.uth.capstone.enums.ClaimStatus;
import com.uth.capstone.enums.ItemType;
import lombok.*;

import java.time.LocalDateTime;

/**
 * DTO phản hồi thông tin yêu cầu xác minh nhận đồ.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ClaimResponse {

    private Integer claimId;
    private Integer postId;
    private String postTitle;
    private ItemType postItemType;
    private UserResponse claimant;
    private String proofDescription;
    private String proofAttachmentUrl;
    private ClaimStatus status;
    private LocalDateTime processedAt;
    private LocalDateTime createdAt;

    // Mở khóa thông tin liên hệ khi yêu cầu được chấp thuận (ACCEPTED)
    private String contactPhone;
    private String contactEmail;
}
