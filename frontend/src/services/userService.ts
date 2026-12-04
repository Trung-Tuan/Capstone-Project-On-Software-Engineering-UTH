import axiosClient from './api/axiosClient';
import { API_ENDPOINTS } from './api/apiEndpoints';
import type { ApiResponse, User } from '@types';

export interface UpdateProfilePayload {
  fullName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
}

export const userService = {
  /**
   * Lấy thông tin hồ sơ của người dùng hiện tại
   */
  async getProfile(): Promise<User> {
    const response = await axiosClient.get<ApiResponse<User>>(
      API_ENDPOINTS.USER.PROFILE
    );
    return response.data.result;
  },

  /**
   * Cập nhật thông tin hồ sơ cá nhân
   */
  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const response = await axiosClient.put<ApiResponse<User>>(
      API_ENDPOINTS.USER.UPDATE_PROFILE,
      payload
    );
    return response.data.result;
  },
};
