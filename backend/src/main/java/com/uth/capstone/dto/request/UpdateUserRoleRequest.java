package com.uth.capstone.dto.request;

import com.uth.capstone.enums.Role;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRoleRequest {

    @NotNull(message = "Vai trò người dùng không được để trống")
    private Role role;
}
