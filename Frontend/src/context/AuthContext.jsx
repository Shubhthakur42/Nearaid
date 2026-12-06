import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../api/auth';
import { setAuthFailureHandler } from '../api/axiosInstance';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const navigate = useNavigate();
  const hasSessionRef = useRef(false);

  useEffect(() => {
    hasSessionRef.current = Boolean(user);
  }, [user]);

  useEffect(() => {
    setAuthFailureHandler(({ skipRedirect }) => {
      const hadActiveSession = hasSessionRef.current;
      setUser(null);
      if (!skipRedirect && hadActiveSession) {
        navigate('/login', {
          replace: true,
          state: { notice: 'Your session expired. Log in again to continue.' },
        });
      }
    });

    return () => setAuthFailureHandler(null);
  }, [navigate]);

  const refreshUser = useCallback(async (options = {}) => {
    const profile = await getCurrentUser({
      _skipAuthRedirect: Boolean(options.skipRedirect),
    });
    setUser(profile);
    return profile;
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const profile = await getCurrentUser({ _skipAuthRedirect: true });
        if (active) {
          setUser(profile);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      navigate('/login', { replace: true });
    }
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      isInitializing,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isInitializing, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
