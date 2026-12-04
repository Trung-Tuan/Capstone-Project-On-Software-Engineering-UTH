package com.uth.capstone.repository;

import com.uth.capstone.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LocationRepository extends JpaRepository<Location, Integer> {

    List<Location> findByBuildingNameIgnoreCaseAndRoomZoneIgnoreCase(String buildingName, String roomZone);
}
