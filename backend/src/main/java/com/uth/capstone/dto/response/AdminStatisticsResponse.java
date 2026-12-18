package com.uth.capstone.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStatisticsResponse {

    private int month;
    private int year;
    private long totalApprovedPosts;
    private long totalLostPosts;
    private long totalFoundPosts;
    private long totalReturnedPosts;
    private long pendingModerationCount;
    private long disputedClaimsCount;
    private int returnRatePercent;
    private List<MonthlyStatPoint> monthlyTrend;
    private List<HotspotItem> hotspots;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyStatPoint {
        private String month;
        private long lostCount;
        private long foundCount;
        private long returnedCount;
        private int returnRate;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class HotspotItem {
        private Integer locationId;
        private String buildingName;
        private String roomZone;
        private long lostCount;
        private long returnedCount;
    }
}
