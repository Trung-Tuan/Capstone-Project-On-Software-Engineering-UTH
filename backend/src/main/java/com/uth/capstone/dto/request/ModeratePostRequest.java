package com.uth.capstone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModeratePostRequest {

    @NotBlank(message = "Quyết định kiểm duyệt không được để trống (APPROVED hoặc REJECTED)")
    private String decision;

    @Size(max = 500, message = "Lý do từ chối không vượt quá 500 ký tự")
    private String reason;
}
