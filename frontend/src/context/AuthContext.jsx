import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'swiftparcel_token';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [customer, setCustomer] = useState(null);
  const [authLoading, setAuthLoading] = useState(
    Boolean(localStorage.getItem(TOKEN_KEY))
  );

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (!token) {
        setCustomer(null);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      try {
        const data = await authApi.me(token);
        if (active) {
          setCustomer(data.user);
        }
      } catch {
        if (active) {
          localStorage.removeItem(TOKEN_KEY);
          setToken('');
          setCustomer(null);
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, [token]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setCustomer(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setCustomer(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setCustomer(null);
  };

  const role = customer?.role || '';

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        role,
        authLoading,
        isAuthenticated: Boolean(customer && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
