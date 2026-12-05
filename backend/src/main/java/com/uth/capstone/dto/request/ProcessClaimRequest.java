package com.uth.capstone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProcessClaimRequest {

    @NotBlank(message = "Hành động xử lý không được để trống (ACCEPTED, REJECTED hoặc ESCALATE)")
    private String action;

    @Size(max = 500, message = "Ghi chú chuyển tranh chấp không vượt quá 500 ký tự")
    private String escalateNote;
}
