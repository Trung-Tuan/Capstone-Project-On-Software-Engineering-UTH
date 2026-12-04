package com.uth.capstone.dto.response;

import lombok.*;

/**
 * DTO trả về số liệu tổng quan trên trang Admin Dashboard.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalPosts;
    private long returnedItems;
    private long totalUsers;
    private long pendingPosts;
}
