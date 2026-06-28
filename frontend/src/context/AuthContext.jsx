import { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        await apiRequest('/users/csrf/');
        const data = await apiRequest('/users/check-auth/');
        if (data.isAuthenticated) {
          setUser(data.user);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    initializeAuth();
  }, []);

  const login = async (email, password) => {
    const data = await apiRequest('/users/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const checkData = await apiRequest('/users/check-auth/');
    if (checkData.isAuthenticated) {
      setUser(checkData.user);
    }
    return data;
  };

  const register = async (username, email, password) => {
    const data = await apiRequest('/users/register/', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });

    return data;
  };

  const logout = async () => {
    await apiRequest('/users/logout/', { method: 'POST' });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}