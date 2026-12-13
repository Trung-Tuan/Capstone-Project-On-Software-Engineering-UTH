package com.uth.capstone.service;

import com.uth.capstone.dto.request.CategoryRequest;
import com.uth.capstone.dto.request.LocationRequest;
import com.uth.capstone.dto.response.PostResponse;
import com.uth.capstone.entity.Category;
import com.uth.capstone.entity.Location;
import com.uth.capstone.exception.AppException;
import com.uth.capstone.exception.ErrorCode;
import com.uth.capstone.repository.CategoryRepository;
import com.uth.capstone.repository.ItemPostRepositoryImpl;
import com.uth.capstone.repository.LocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Objects;

/**
 * Service cung cấp dữ liệu Danh mục đồ vật (Category) và Địa điểm khuôn viên UTH (Location) trực tiếp từ CSDL.
 */
@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final LocationRepository locationRepository;

    @Transactional(readOnly = true)
    public List<PostResponse.CategoryInfo> getAllCategories() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "categoryId"))
                .stream()
                .map(this::toCategoryInfo)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PostResponse.LocationInfo> getAllLocations() {
        return locationRepository.findAll(Sort.by(Sort.Direction.ASC, "locationId"))
                .stream()
                .map(this::toLocationInfo)
                .toList();
    }

    @Transactional
    public PostResponse.CategoryInfo createCategory(CategoryRequest request) {
        String name = request.getCategoryName().trim();
        categoryRepository.findByCategoryNameIgnoreCase(name).ifPresent(existing -> {
            throw new AppException(ErrorCode.CATEGORY_ALREADY_EXISTS);
        });

        Category category = Category.builder()
                .categoryName(name)
                .icon(StringUtils.hasText(request.getIcon()) ? request.getIcon().trim() : null)
                .build();
        return toCategoryInfo(categoryRepository.save(category));
    }

    @Transactional
    public PostResponse.CategoryInfo updateCategory(Integer categoryId, CategoryRequest request) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        String name = request.getCategoryName().trim();
        categoryRepository.findByCategoryNameIgnoreCase(name)
                .filter(existing -> !existing.getCategoryId().equals(categoryId))
                .ifPresent(existing -> {
                    throw new AppException(ErrorCode.CATEGORY_ALREADY_EXISTS);
                });

        category.setCategoryName(name);
        if (request.getIcon() != null) {
            category.setIcon(StringUtils.hasText(request.getIcon()) ? request.getIcon().trim() : null);
        }
        return toCategoryInfo(categoryRepository.save(category));
    }

    @Transactional
    public PostResponse.LocationInfo createLocation(LocationRequest request) {
        String building = request.getBuildingName().trim();
        String floor = normalizeFloorForStorage(request.getFloor());
        String roomZone = request.getRoomZone().trim();

        ensureLocationUnique(building, floor, roomZone, null);

        Location location = Location.builder()
                .buildingName(building)
                .floor(floor)
                .roomZone(roomZone)
                .build();
        return toLocationInfo(locationRepository.save(location));
    }

    @Transactional
    public PostResponse.LocationInfo updateLocation(Integer locationId, LocationRequest request) {
        Location location = locationRepository.findById(locationId)
                .orElseThrow(() -> new AppException(ErrorCode.LOCATION_NOT_FOUND));

        String building = request.getBuildingName().trim();
        String floor = normalizeFloorForStorage(request.getFloor());
        String roomZone = request.getRoomZone().trim();

        ensureLocationUnique(building, floor, roomZone, locationId);

        location.setBuildingName(building);
        location.setFloor(floor);
        location.setRoomZone(roomZone);
        return toLocationInfo(locationRepository.save(location));
    }

    private String normalizeFloorForStorage(String rawFloor) {
        if (!StringUtils.hasText(rawFloor)) {
            return null;
        }
        String normalized = ItemPostRepositoryImpl.normalizeFloorParam(rawFloor);
        return StringUtils.hasText(normalized) ? normalized : null;
    }

    private void ensureLocationUnique(String building, String floor, String roomZone, Integer excludeId) {
        String normalizedFloor = floor == null ? "" : floor.toLowerCase();
        boolean duplicate = locationRepository
                .findByBuildingNameIgnoreCaseAndRoomZoneIgnoreCase(building, roomZone)
                .stream()
                .filter(l -> !Objects.equals(l.getLocationId(), excludeId))
                .anyMatch(l -> {
                    String existingFloor = l.getFloor() == null ? "" : l.getFloor().trim().toLowerCase();
                    return existingFloor.equals(normalizedFloor);
                });
        if (duplicate) {
            throw new AppException(ErrorCode.LOCATION_ALREADY_EXISTS);
        }
    }

    private PostResponse.CategoryInfo toCategoryInfo(Category c) {
        return PostResponse.CategoryInfo.builder()
                .categoryId(c.getCategoryId())
                .categoryName(c.getCategoryName())
                .icon(c.getIcon())
                .build();
    }

    private PostResponse.LocationInfo toLocationInfo(Location l) {
        return PostResponse.LocationInfo.builder()
                .locationId(l.getLocationId())
                .buildingName(l.getBuildingName())
                .floor(l.getFloor())
                .roomZone(l.getRoomZone())
                .build();
    }
}
