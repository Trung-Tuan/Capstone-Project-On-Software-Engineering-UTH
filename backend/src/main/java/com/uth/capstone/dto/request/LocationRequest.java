package com.uth.capstone.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LocationRequest {

    @NotBlank(message = "Tên tòa nhà / cơ sở không được để trống")
    @Size(max = 100, message = "Tên tòa nhà không vượt quá 100 ký tự")
    private String buildingName;

    @Size(max = 50, message = "Thông tin tầng không vượt quá 50 ký tự")
    private String floor;

    @NotBlank(message = "Tên phòng / khu vực không được để trống")
    @Size(max = 100, message = "Tên phòng / khu vực không vượt quá 100 ký tự")
    private String roomZone;
}
