package com.uth.capstone.dto.request;

import com.uth.capstone.enums.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserStatusRequest {

    @NotNull(message = "Trạng thái tài khoản không được để trống (ACTIVE hoặc LOCKED)")
    private UserStatus status;
}
