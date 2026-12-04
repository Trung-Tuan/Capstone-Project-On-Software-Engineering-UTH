package com.uth.capstone.controller;

import com.uth.capstone.dto.response.ApiResponse;
import com.uth.capstone.entity.Category;
import com.uth.capstone.entity.Location;
import com.uth.capstone.repository.CategoryRepository;
import com.uth.capstone.repository.LocationRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controller cung cấp API tra cứu danh mục đồ vật và địa điểm trong khuôn viên trường UTH.
 */
@RestController
@RequestMapping({"/api", ""})
@RequiredArgsConstructor
@Tag(name = "Catalog", description = "API Tra cứu Danh mục đồ vật và Địa điểm khuôn viên trường UTH")
public class CatalogController {

    private final CategoryRepository categoryRepository;
    private final LocationRepository locationRepository;

    @GetMapping("/categories")
    @Operation(summary = "Lấy danh sách toàn bộ danh mục đồ vật")
    public ResponseEntity<ApiResponse<List<Category>>> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    @GetMapping("/locations")
    @Operation(summary = "Lấy danh sách toàn bộ địa điểm trong trường UTH")
    public ResponseEntity<ApiResponse<List<Location>>> getAllLocations() {
        List<Location> locations = locationRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success(locations));
    }
}
