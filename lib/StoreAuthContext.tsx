"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import axios from "axios";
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
  setSession: (token: string, user: StoreUser) => void;
}

const StoreAuthContext = createContext<StoreAuthContextValue | null>(null);

const TOKEN_KEY = "store_token";
const USER_KEY = "store_user";
const BASE = process.env.NEXT_PUBLIC_API_URL;

function normalizeUser(u: AuthUser): StoreUser {
  return { id: u._id, name: u.name, email: u.email, role: u.role };
}

export function StoreAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function hydrate() {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);
        if (!storedToken || !storedUser) return;

        // Validate token against the server — auto-logout if user was deleted
        await axios.get(`${BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });

        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        // Token invalid or user deleted — clear session silently
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } finally {
        setIsLoading(false);
      }
    }
    hydrate();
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

  const setSession = useCallback((token: string, user: StoreUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setToken(token);
    setUser(user);
  }, []);

  return (
    <StoreAuthContext.Provider
      value={{ user, token, isLoggedIn: !!user, isLoading, login, logout, updateUser, setSession }}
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
