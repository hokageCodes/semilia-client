"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { loginRequest, type AuthUser } from "./api/storeAuth";

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface StoreAuthContextValue {
  user: StoreUser | null;
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (changes: Partial<StoreUser>) => void;
}

const StoreAuthContext = createContext<StoreAuthContextValue | null>(null);

const TOKEN_KEY = "store_token";
const USER_KEY = "store_user";

function normalizeUser(u: AuthUser): StoreUser {
  return { id: u._id, name: u.name, email: u.email, role: u.role };
}

export function StoreAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.error("[StoreAuth] Failed to hydrate session:", err);
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginRequest(email, password);
    const normalized = normalizeUser(data.user);
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    setToken(data.token);
    setUser(normalized);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((changes: Partial<StoreUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...changes };
      localStorage.setItem(USER_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <StoreAuthContext.Provider
      value={{ user, token, isLoggedIn: !!user, isLoading, login, logout, updateUser }}
    >
      {children}
    </StoreAuthContext.Provider>
  );
}

export function useStoreAuth() {
  const ctx = useContext(StoreAuthContext);
  if (!ctx) throw new Error("useStoreAuth must be used within StoreAuthProvider");
  return ctx;
}
