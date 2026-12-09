import { createContext, useContext, useEffect, useState } from 'react';
import { apiGet, apiSend } from '../services/api';

const AuthContext = createContext({ admin: null, loading: true, login: async () => {}, logout: async () => {} });

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet('/api/admin/me')
      .then(d => setAdmin(d.admin))
      .catch(() => setAdmin(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const d = await apiSend('/api/admin/login', { method: 'POST', body: { email, password } });
    setAdmin(d.admin);
    return d.admin;
  };

  const logout = async () => {
    try { await apiSend('/api/admin/logout', { method: 'POST' }); } catch { /* cookie cleared below anyway */ }
    setAdmin(null);
  };

  return <AuthContext.Provider value={{ admin, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
