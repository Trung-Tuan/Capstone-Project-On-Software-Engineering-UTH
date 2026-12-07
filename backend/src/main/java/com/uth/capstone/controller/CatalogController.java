package com.uth.capstone.controller;

import com.uth.capstone.dto.request.CategoryRequest;
import com.uth.capstone.dto.request.LocationRequest;
import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.dto.response.PostResponse;
import com.uth.capstone.service.CatalogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller cung cấp API tra cứu công khai và quản trị Danh mục đồ vật & Địa điểm UTH từ CSDL.
 */
@RestController
@RequiredArgsConstructor
@Tag(name = "Catalogs", description = "API Danh mục đồ vật (Category) và Địa điểm khuôn viên UTH (Location)")
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping({"/api/categories", "/categories"})
    @Operation(summary = "Lấy toàn bộ danh mục đồ vật từ CSDL")
    public ResponseEntity<ApiResponse<List<PostResponse.CategoryInfo>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(catalogService.getAllCategories()));
    }

    @GetMapping({"/api/locations", "/locations"})
    @Operation(summary = "Lấy toàn bộ địa điểm khuôn viên UTH từ CSDL")
    public ResponseEntity<ApiResponse<List<PostResponse.LocationInfo>>> getLocations() {
        return ResponseEntity.ok(ApiResponse.success(catalogService.getAllLocations()));
    }

    @PostMapping({"/api/admin/categories", "/admin/categories"})
    @PreAuthorize("hasAnyRole('ADMIN', 'SAC')")
    @Operation(summary = "Thêm mới danh mục đồ vật (ADMIN / SAC)")
    public ResponseEntity<ApiResponse<PostResponse.CategoryInfo>> createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đã thêm danh mục mới", catalogService.createCategory(request)));
    }

    @PutMapping({"/api/admin/categories/{id}", "/admin/categories/{id}"})
    @PreAuthorize("hasAnyRole('ADMIN', 'SAC')")
    @Operation(summary = "Cập nhật danh mục đồ vật (ADMIN / SAC)")
    public ResponseEntity<ApiResponse<PostResponse.CategoryInfo>> updateCategory(
            @PathVariable("id") Integer id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật danh mục", catalogService.updateCategory(id, request)));
    }

    @PostMapping({"/api/admin/locations", "/admin/locations"})
    @PreAuthorize("hasAnyRole('ADMIN', 'SAC')")
    @Operation(summary = "Thêm mới địa điểm UTH (ADMIN / SAC)")
    public ResponseEntity<ApiResponse<PostResponse.LocationInfo>> createLocation(
            @Valid @RequestBody LocationRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đã thêm địa điểm mới", catalogService.createLocation(request)));
    }

    @PutMapping({"/api/admin/locations/{id}", "/admin/locations/{id}"})
    @PreAuthorize("hasAnyRole('ADMIN', 'SAC')")
    @Operation(summary = "Cập nhật địa điểm UTH (ADMIN / SAC)")
    public ResponseEntity<ApiResponse<PostResponse.LocationInfo>> updateLocation(
            @PathVariable("id") Integer id,
            @Valid @RequestBody LocationRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã cập nhật địa điểm", catalogService.updateLocation(id, request)));
    }
}
