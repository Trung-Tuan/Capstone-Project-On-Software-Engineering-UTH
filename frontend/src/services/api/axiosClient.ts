import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, STORAGE_KEYS } from '@constants/index';
import type { ApiError } from '@/types';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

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

axiosClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError: ApiError = {
      message: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
      status: error.response?.status ?? 0,
    };

    if (error.response?.data && typeof error.response.data === 'object') {
      const payload = error.response.data as {
        code?: number;
        message?: string;
        errors?: Record<string, string[]>;
      };
      apiError.code = payload.code;
      apiError.message = payload.message ?? apiError.message;
      apiError.errors = payload.errors;
    } else if (error.code === 'ECONNABORTED') {
      apiError.message = 'Yêu cầu hết thời gian chờ. Vui lòng kiểm tra kết nối máy chủ.';
    } else if (!error.response) {
      apiError.message = 'Không thể kết nối đến máy chủ Backend (http://localhost:8080).';
    }

    return Promise.reject(apiError);
  },
);

export default axiosClient;
