import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'renagha_admin_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const response = await api.me(token);
        if (active && response.data?.role === 'admin') setUser(response.data);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        if (active) {
          setToken('');
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    restoreSession();
    return () => { active = false; };
  }, [token]);

  async function login(credentials) {
    const response = await api.login({ ...credentials, device_name: 'renagha-react-admin' });
    if (response.data?.user?.role !== 'admin') {
      throw new Error('Akun ini bukan administrator.');
    }
    localStorage.setItem(TOKEN_KEY, response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data.user;
  }

  async function logout() {
    try {
      if (token) await api.logout(token);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken('');
      setUser(null);
    }
  }

  const value = useMemo(() => ({
    token,
    user,
    isLoading,
    isAdmin: user?.role === 'admin',
    login,
    logout,
  }), [token, user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return context;
}
