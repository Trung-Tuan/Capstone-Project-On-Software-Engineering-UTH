package com.uth.capstone.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.uth.capstone.enums.ClaimStatus;
import com.uth.capstone.enums.ItemType;
import com.uth.capstone.enums.PostStatus;
import lombok.*;

import java.time.LocalDateTime;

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
    private PostStatus postStatus;
    private String postLocationLabel;
    private String postImageUrl;

    private Integer postAuthorId;
    private String postAuthorName;
    private String postAuthorEmail;
    private String postAuthorPhone;

    private Integer claimantUserId;
    private String claimantName;
    private String claimantEmail;
    private String claimantStudentId;
    private String claimantPhone;

    private String proofDescription;
    private String proofAttachmentUrl;
    private ClaimStatus status;
    private Boolean escalatedToAdmin;
    private String escalateNote;
    private LocalDateTime processedAt;
    private LocalDateTime createdAt;
}
