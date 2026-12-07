"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  clearStoredAuth,
  fetchMe,
  getStoredAuth,
  googleLogin,
  regenerateApiKey,
  setStoredAuth,
} from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = getStoredAuth();
    if (!stored?.token) {
      setLoading(false);
      return;
    }

    fetchMe(stored.token)
      .then((me) => {
        setToken(stored.token);
        setUser(me);
        setStoredAuth({ token: stored.token, user: me });
      })
      .catch(() => {
        clearStoredAuth();
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    const data = await googleLogin(credential);
    setToken(data.token);
    setUser(data.user);
    setStoredAuth({ token: data.token, user: data.user });
    return data;
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  const refreshApiKey = useCallback(async () => {
    if (!token) throw new Error("Not authenticated");
    const data = await regenerateApiKey(token);
    setUser((prev) => {
      const next = {
        ...prev,
        api_key: data.api_key,
        api_key_created_at: data.api_key_created_at,
      };
      setStoredAuth({ token, user: next });
      return next;
    });
    return data;
  }, [token]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      loginWithGoogle,
      logout,
      refreshApiKey,
      apiKey: user?.api_key || null,
    }),
    [user, token, loading, loginWithGoogle, logout, refreshApiKey]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
