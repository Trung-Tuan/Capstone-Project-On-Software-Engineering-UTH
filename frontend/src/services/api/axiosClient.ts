import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '@constants/index';
import type { ApiResponse, ApiError } from '@types';

// ── Axios instance tập trung ──────────────────────────────
export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// ── Request interceptor ───────────────────────────────────
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor ──────────────────────────────────
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const responseData = error.response?.data as Partial<ApiResponse<unknown>> & { errors?: Record<string, string[]> } | undefined;

    // Xử lý 401 Unauthorized / Hết hạn phiên đăng nhập
    if (status === 401) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);

      // Tránh redirect lặp nếu đang ở màn hình login
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.dispatchEvent(new CustomEvent('auth:session-expired'));
      }
    }

    // Chuẩn hóa lỗi theo cấu trúc ApiResponse Backend
    const apiError: ApiError = {
      status: status ?? 0,
      code: responseData?.code,
      message: responseData?.message || getDefaultErrorMessage(status),
      errors: responseData?.errors,
    };

    if (error.code === 'ECONNABORTED') {
      apiError.message = 'Yêu cầu hết thời gian chờ (Timeout). Vui lòng thử lại sau.';
    } else if (!error.response) {
      apiError.message = 'Không thể kết nối đến máy chủ Backend (Port 8080). Vui lòng kiểm tra lại dịch vụ.';
    }

    return Promise.reject(apiError);
  },
);

function getDefaultErrorMessage(status?: number): string {
  switch (status) {
    case 400:
      return 'Dữ liệu yêu cầu không hợp lệ (400 Bad Request).';
    case 401:
      return 'Phiên làm việc đã hết hạn hoặc chưa đăng nhập (401 Unauthorized).';
    case 403:
      return 'Bạn không có quyền thực hiện hành động này (403 Forbidden).';
    case 404:
      return 'Không tìm thấy tài nguyên yêu cầu (404 Not Found).';
    case 409:
      return 'Dữ liệu bị xung đột trên hệ thống (409 Conflict).';
    case 500:
      return 'Lỗi máy chủ nội bộ. Vui lòng thử lại sau (500 Internal Server Error).';
    default:
      return 'Đã có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại.';
  }
}

export default axiosClient;
