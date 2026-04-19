// src/context/AuthContext.jsx
// Single source of truth for authentication state.
// Exposes: user, token, isLoading, login(), register(), logout()

import { createContext, useState, useEffect, useCallback } from 'react';
import { registerApi, loginApi, getMeApi } from '@/api/authApi.js';

export const AuthContext = createContext(null);

// Storage helpers — keep localStorage access in one place
const storage = {
  get:    (key)        => localStorage.getItem(key),
  set:    (key, value) => localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)),
  remove: (key)        => localStorage.removeItem(key),
};

export const AuthProvider = ({ children }) => {
  const [user,      setUser]      = useState(null);
  const [token,     setToken]     = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true on mount until hydration complete

  // ── Hydrate from localStorage on first load ─────────────────
  useEffect(() => {
    const hydrate = async () => {
      const storedToken = storage.get('token');
      const storedUser  = storage.get('user');

      if (!storedToken || !storedUser) {
        setIsLoading(false);
        return;
      }

      try {
        // Re-validate token against server (catches expired tokens)
        const { user: freshUser } = await getMeApi();
        setToken(storedToken);
        setUser(freshUser);
      } catch {
        // Token invalid or expired — clear everything
        storage.remove('token');
        storage.remove('user');
      } finally {
        setIsLoading(false);
      }
    };

    hydrate();
  }, []);

  // ── Persist auth state ───────────────────────────────────────
  const persistAuth = useCallback((token, user) => {
    storage.set('token', token);
    storage.set('user', user);
    setToken(token);
    setUser(user);
  }, []);

  // ── Register ────────────────────────────────────────────────
  const register = useCallback(async (formData) => {
    const { token, user } = await registerApi(formData);
    persistAuth(token, user);
    return user;
  }, [persistAuth]);

  // ── Login ───────────────────────────────────────────────────
  const login = useCallback(async (formData) => {
    const { token, user } = await loginApi(formData);
    persistAuth(token, user);
    return user;
  }, [persistAuth]);

  // ── Logout ──────────────────────────────────────────────────
  const logout = useCallback(() => {
    storage.remove('token');
    storage.remove('user');
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};