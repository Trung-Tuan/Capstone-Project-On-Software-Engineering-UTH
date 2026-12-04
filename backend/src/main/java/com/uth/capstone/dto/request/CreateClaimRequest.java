package com.uth.capstone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * DTO gửi yêu cầu xác minh nhận lại đồ (POST /api/posts/{id}/claims).
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateClaimRequest {

    @NotBlank(message = "Mô tả bằng chứng nhận diện đồ vật không được để trống")
    @Size(min = 10, max = 2000, message = "Mô tả bằng chứng phải từ 10 đến 2000 ký tự")
    private String proofDescription;

    @Size(max = 500, message = "Đường dẫn ảnh bằng chứng không vượt quá 500 ký tự")
    private String proofAttachmentUrl;
}
