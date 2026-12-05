import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { STORAGE_KEYS, isAdminRole } from '@constants/index';
import { authService } from '@services/clfsService';
import type { AuthResponse, AuthState, User } from '@/types';

interface AuthContextValue extends AuthState {
  isAdmin: boolean;
  loginWithGoogle: (idToken: string) => Promise<User>;
  loginWithEmail: (payload: { email: string; fullName?: string; phoneNumber?: string }) => Promise<User>;
  updateProfile: (payload: { fullName?: string; phoneNumber?: string }) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readInitialAuth(): { user: User | null; token: string | null } {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (token && rawUser && !token.startsWith('demo-jwt-')) {
      return { token, user: JSON.parse(rawUser) as User };
    }
    if (token?.startsWith('demo-jwt-')) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  } catch {
    // Ignore storage parse failure
  }
  return { user: null, token: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = readInitialAuth();
  const [user, setUser] = useState<User | null>(initial.user);
  const [token, setToken] = useState<string | null>(initial.token);
  const [isLoading, setIsLoading] = useState(false);

  const persistSession = useCallback((res: AuthResponse) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, res.accessToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.user));
    setToken(res.accessToken);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)) return;
    try {
      const freshUser = await authService.fetchMe();
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(freshUser));
      setUser(freshUser);
    } catch {
      logout();
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      void refreshUser();
    }
  }, [token, refreshUser]);

  const loginWithGoogle = useCallback(
    async (idToken: string) => {
      setIsLoading(true);
      try {
        const res = await authService.loginWithGoogleIdToken(idToken);
        return persistSession(res);
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const loginWithEmail = useCallback(
    async (payload: { email: string; fullName?: string; phoneNumber?: string }) => {
      setIsLoading(true);
      try {
        const res = await authService.loginWithSchoolEmail(payload);
        return persistSession(res);
      } finally {
        setIsLoading(false);
      }
    },
    [persistSession],
  );

  const updateProfile = useCallback(async (payload: { fullName?: string; phoneNumber?: string }) => {
    const updated = await authService.updateProfile(payload);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    setUser(updated);
    return updated;
  }, []);

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    isAdmin: isAdminRole(user?.role),
    loginWithGoogle,
    loginWithEmail,
    updateProfile,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
