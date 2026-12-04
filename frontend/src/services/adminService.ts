import axiosClient from './api/axiosClient';
import { API_ENDPOINTS } from './api/apiEndpoints';
import type { ApiResponse, Post, User, PageResponse } from '@types';

export interface AdminDashboardStats {
  totalPosts: number;
  totalUsers: number;
  totalClaims: number;
  pendingPosts: number;
  resolvedPosts: number;
}

export interface ModeratePostPayload {
  action: 'APPROVE' | 'REJECT';
  reason?: string;
}

export interface UpdateUserStatusPayload {
  status: 'ACTIVE' | 'BANNED' | 'INACTIVE';
}

export const adminService = {
  /**
   * Lấy số liệu thống kê tổng quan của hệ thống
   */
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await axiosClient.get<ApiResponse<AdminDashboardStats>>(
      API_ENDPOINTS.ADMIN.DASHBOARD
    );
    return response.data.result;
  },

  /**
   * Lấy danh sách các bài đăng đang chờ phê duyệt
   */
  async getPendingPosts(page = 0, size = 10): Promise<PageResponse<Post>> {
    const response = await axiosClient.get<ApiResponse<PageResponse<Post>>>(
      API_ENDPOINTS.ADMIN.PENDING_POSTS,
      { params: { page, size } }
    );
    return response.data.result;
  },

  /**
   * Phê duyệt hoặc từ chối bài đăng
   */
  async moderatePost(postId: number, payload: ModeratePostPayload): Promise<Post> {
    const response = await axiosClient.patch<ApiResponse<Post>>(
      API_ENDPOINTS.ADMIN.MODERATE_POST(postId),
      payload
    );
    return response.data.result;
  },

  /**
   * Lấy danh sách tất cả người dùng trong hệ thống
   */
  async getAllUsers(page = 0, size = 10): Promise<PageResponse<User>> {
    const response = await axiosClient.get<ApiResponse<PageResponse<User>>>(
      API_ENDPOINTS.ADMIN.USERS,
      { params: { page, size } }
    );
    return response.data.result;
  },

  /**
   * Cập nhật trạng thái người dùng (Khóa/Mở khóa)
   */
  async updateUserStatus(userId: number, payload: UpdateUserStatusPayload): Promise<User> {
    const response = await axiosClient.patch<ApiResponse<User>>(
      API_ENDPOINTS.ADMIN.UPDATE_USER_STATUS(userId),
      payload
    );
    return response.data.result;
  },
};
