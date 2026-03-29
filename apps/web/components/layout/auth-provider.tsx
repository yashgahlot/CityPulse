"use client";

import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  apiFetch,
  clearAuthSession,
  persistAuthSession,
  readAuthSession,
} from "@/lib/api";
import type { AuthResponse, UserProfile } from "@/lib/types";

type AuthContextValue = {
  token: string | null;
  user: UserProfile | null;
  isReady: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthResponse>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const session = readAuthSession();
    startTransition(() => {
      setToken(session?.token ?? null);
      setUser(session?.user ?? null);
      setIsReady(true);
    });
  }, []);

  useEffect(() => {
    const handleExpiredAuth = () => {
      clearAuthSession();
      setToken(null);
      setUser(null);
    };

    window.addEventListener("moms-auth-expired", handleExpiredAuth);

    return () => {
      window.removeEventListener("moms-auth-expired", handleExpiredAuth);
    };
  }, []);

  const updateSession = (payload: AuthResponse) => {
    persistAuthSession(payload);
    setToken(payload.token);
    setUser(payload.user);
    return payload;
  };

  const value: AuthContextValue = {
    token,
    user,
    isReady,
    async login(email, password) {
      const payload = await apiFetch<AuthResponse>("/api/auth/login", {
        method: "POST",
        json: { email, password },
      });

      return updateSession(payload);
    },
    async register(payload) {
      const response = await apiFetch<AuthResponse>("/api/auth/register", {
        method: "POST",
        json: payload,
      });

      return updateSession(response);
    },
    logout() {
      clearAuthSession();
      setToken(null);
      setUser(null);
    },
    async refreshUser() {
      if (!token) return;
      const response = await apiFetch<{ user: UserProfile }>("/api/auth/me", {
        token,
      });
      persistAuthSession({ token, user: response.user });
      setUser(response.user);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
