import { createContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/authApi.js';
import { errorMessage, http } from '../api/http.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startupError, setStartupError] = useState('');

  useEffect(() => {
    let active = true;
    authApi.me()
      .then(current => { if (active) setUser(current); })
      .catch(error => {
        if (active && error.response?.status !== 401) {
          setStartupError(errorMessage(error));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const id = http.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401 && !error.config?.url?.endsWith('/login')) {
          setUser(null);
        }
        return Promise.reject(error);
      },
    );
    return () => http.interceptors.response.eject(id);
  }, []);

  const login = useCallback(async (role, credentials) => {
    const current = await authApi.login(role, credentials);
    setUser(current);
    setStartupError('');
    return current;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, startupError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
