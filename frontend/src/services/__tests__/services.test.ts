import { describe, it, expect, beforeEach } from 'vitest';
import { STORAGE_KEYS } from '@constants/index';
import { authService } from '../authService';
import { API_ENDPOINTS } from '../api/apiEndpoints';

describe('API Endpoints Definition', () => {
  it('should generate correct endpoint URLs', () => {
    expect(API_ENDPOINTS.POSTS.LIST).toBe('/posts');
    expect(API_ENDPOINTS.POSTS.DETAIL(42)).toBe('/posts/42');
    expect(API_ENDPOINTS.POSTS.UPDATE_STATUS(42)).toBe('/posts/42/status');
    expect(API_ENDPOINTS.CLAIMS.CREATE(10)).toBe('/posts/10/claims');
    expect(API_ENDPOINTS.CLAIMS.PROCESS(5)).toBe('/claims/5');
    expect(API_ENDPOINTS.ADMIN.MODERATE_POST(15)).toBe('/admin/posts/15/moderation');
    expect(API_ENDPOINTS.ADMIN.UPDATE_USER_STATUS(99)).toBe('/admin/users/99/status');
  });
});

describe('Auth Service Storage Helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should store and retrieve access token correctly', () => {
    expect(authService.getStoredToken()).toBeNull();
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, 'test-jwt-token-123');
    expect(authService.getStoredToken()).toBe('test-jwt-token-123');
  });

  it('should store and retrieve user correctly', () => {
    expect(authService.getStoredUser()).toBeNull();
    const mockUser = {
      userId: 1,
      email: 'student@uth.edu.vn',
      fullName: 'Nguyen Van A',
      role: 'STUDENT' as const,
      status: 'ACTIVE' as const,
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
    const retrieved = authService.getStoredUser();
    expect(retrieved).not.toBeNull();
    expect(retrieved?.email).toBe('student@uth.edu.vn');
    expect(retrieved?.fullName).toBe('Nguyen Van A');
  });

  it('should clear stored credentials on logout', () => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, 'test-token');
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ userId: 1 }));
    authService.logout();
    expect(authService.getStoredToken()).toBeNull();
    expect(authService.getStoredUser()).toBeNull();
  });
});
