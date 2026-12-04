import axiosClient from './api/axiosClient';
import { AUTH_ENDPOINTS } from './api/apiEndpoints';
import { STORAGE_KEYS } from '@constants/index';
import type { ApiResponse, AuthResponse, User } from '@types';

export const authService = {
  /**
   * Đăng nhập bằng Google ID Token (Google Identity Services)
   */
  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    const response = await axiosClient.post<ApiResponse<AuthResponse>>(
      AUTH_ENDPOINTS.GOOGLE_LOGIN,
      { idToken },
    );

    const authData = response.data.result;
    if (authData?.accessToken) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, authData.accessToken);
      if (authData.user) {
        // Chuẩn hóa id và name cho tương thích UI
        const normalizedUser: User = {
          ...authData.user,
          id: authData.user.userId,
          name: authData.user.fullName,
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(normalizedUser));
      }
    }
    return authData;
  },

  /**
   * Lấy thông tin tài khoản người dùng hiện tại từ JWT
   */
  async getCurrentUser(): Promise<User> {
    const response = await axiosClient.get<ApiResponse<User>>(AUTH_ENDPOINTS.ME);
    const user = response.data.result;
    const normalizedUser: User = {
      ...user,
      id: user.userId,
      name: user.fullName,
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(normalizedUser));
    return normalizedUser;
  },

  /**
   * Đăng xuất khỏi hệ thống
   */
  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  /**
   * Lấy User đã lưu trong localStorage
   */
  getStoredUser(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  /**
   * Lấy Access Token trong localStorage
   */
  getStoredToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },
};

export default authService;
