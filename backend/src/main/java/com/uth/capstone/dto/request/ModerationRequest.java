package com.uth.capstone.dto.request;

import com.uth.capstone.enums.PostStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

/**
 * DTO yêu cầu kiểm duyệt bài đăng (APPROVED / REJECTED) (PATCH /api/admin/posts/{id}/moderation).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModerationRequest {

    @NotNull(message = "Trạng thái kiểm duyệt không được để trống (APPROVED hoặc REJECTED)")
    private PostStatus status;

    private String reason;
}
