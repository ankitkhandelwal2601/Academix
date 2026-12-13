import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { AUTH_USER_STORAGE_KEY } from "@/utils/constants/user-login/login-form/roleRedirect";

export const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = sessionStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setUserState(readStoredUser());
    setIsReady(true);
  }, []);

  const setUser = useCallback((nextUser) => {
    setUserState(nextUser);
    if (nextUser) {
      sessionStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      sessionStorage.removeItem(AUTH_USER_STORAGE_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, [setUser]);

  const value = useMemo(
    () => ({
      user,
      isReady,
      isAuthenticated: Boolean(user),
      setUser,
      logout,
    }),
    [user, isReady, setUser, logout],
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}