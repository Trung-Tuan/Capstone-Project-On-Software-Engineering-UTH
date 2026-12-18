package com.uth.capstone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateClaimRequest {

    @NotBlank(message = "Mô tả bằng chứng xác minh không được để trống")
    @Size(min = 15, max = 2000, message = "Mô tả bằng chứng xác minh phải từ 15 đến 2000 ký tự")
    private String proofDescription;

    @Size(max = 500, message = "Đường dẫn ảnh minh chứng không vượt quá 500 ký tự")
    private String proofAttachmentUrl;
}
