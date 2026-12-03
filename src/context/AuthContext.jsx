import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';

export const AuthContext = createContext(null);

/**
 * DEMO AUTH: the "session" is a user object plus a fake token kept in localStorage.
 * It provides role-based navigation for the demo only and offers no security.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => storage.get(STORAGE_KEYS.SESSION));

  const save = useCallback((next) => {
    setSession(next);
    if (next) storage.set(STORAGE_KEYS.SESSION, next);
    else storage.remove(STORAGE_KEYS.SESSION);
  }, []);

  const login = useCallback(async (email, password, remember = true) => {
    const res = await authService.login(email, password);
    save({ ...res, remember });
    return res.user;
  }, [save]);

  const register = useCallback(async (values) => {
    const res = await authService.register(values);
    save(res);
    return res.user;
  }, [save]);

  const logout = useCallback(() => save(null), [save]);

  const updateUser = useCallback((user) => {
    setSession((s) => {
      const next = { ...s, user: { ...s.user, ...user } };
      storage.set(STORAGE_KEYS.SESSION, next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onUnauthorized = () => save(null);
    window.addEventListener('tasknest:unauthorized', onUnauthorized);
    return () => window.removeEventListener('tasknest:unauthorized', onUnauthorized);
  }, [save]);

  const value = useMemo(
    () => ({ user: session?.user || null, token: session?.token || null, isAuthenticated: Boolean(session?.user), login, register, logout, updateUser }),
    [session, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
