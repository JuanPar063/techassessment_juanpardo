import { useCallback } from 'react';
import useAuthStore from '../store/authStore';
import * as authApi from '../api/auth';

export function useAuth() {
  const { user, token, isAuthenticated, login: storeLogin, logout: storeLogout } = useAuthStore();

  const login = useCallback(async (email, password) => {
    const { data } = await authApi.login({ email, password });
    storeLogin(data.user, data.token);
    return data;
  }, [storeLogin]);

  const register = useCallback(async (userData) => {
    const { data } = await authApi.register(userData);
    storeLogin(data.user, data.token);
    return data;
  }, [storeLogin]);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch {}
    storeLogout();
  }, [storeLogout]);

  const isAdmin = user?.role === 'admin';

  return { user, token, isAuthenticated, isAdmin, login, register, logout };
}
