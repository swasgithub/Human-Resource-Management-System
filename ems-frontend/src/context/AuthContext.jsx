
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMe, logout as apiLogout } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);       
  const [loading, setLoading] = useState(true);     
  useEffect(() => {
    getMe()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))   // 401 = no valid session; stay on login page
      .finally(() => setLoading(false));
  }, []);

  
  const handleAuthResponse = useCallback((userData) => {
    setUser(userData);
  }, []);

  /** Logout — ask the backend to clear the cookie, then clear React state */
  const logout = useCallback(async () => {
    try {
      await apiLogout();  // POST /api/auth/logout 
    } catch {
      // Ignore network errors during logout; we still clear local state
    }
    setUser(null);
  }, []);

  const isAuthenticated = !!user;
  const role = user?.role ?? null;

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticated, role, handleAuthResponse, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
