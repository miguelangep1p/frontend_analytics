"use client";

import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { apiRequest, AuthLoginResponse } from "../lib/api";
import { AuthSession, clearAuthSession, readAuthSession, subscribeAuthSession, writeAuthSession } from "../lib/auth-storage";

type AuthContextValue = {
  authenticated: boolean;
  initializing: boolean;
  session: AuthSession | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const sync = () => setSession(readAuthSession());
    sync();
    setInitializing(false);
    return subscribeAuthSession(sync);
  }, []);

  async function login(username: string, password: string): Promise<void> {
    const response = await apiRequest<AuthLoginResponse>("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) });
    const nextSession: AuthSession = {
      username: response.username,
      accessToken: response.accessToken,
      loggedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + response.expiresIn * 1000).toISOString(),
    };
    writeAuthSession(nextSession);
    setSession(nextSession);
  }

  function logout(): void {
    clearAuthSession();
    setSession(null);
  }

  return <AuthContext.Provider value={{ authenticated: Boolean(session), initializing, session, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider.");
  return context;
}
