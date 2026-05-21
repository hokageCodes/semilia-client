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
import { ADMIN_TOKEN_KEY } from "./api/adminAuth";
import { hydrateAuthHeaders } from "./api/devBearer";
import { requirePublicApiUrl } from "./api/publicApiUrl";

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface StoreAuthContextValue {
  user: StoreUser | null;
  /** Present in development when JWT is returned in JSON; production uses httpOnly cookie only. */
  token: string | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (changes: Partial<StoreUser>) => void;
  setSession: (user: StoreUser, tokenFromBody?: string | null) => void;
}

const StoreAuthContext = createContext<StoreAuthContextValue | null>(null);

const TOKEN_KEY = "store_token";
const USER_KEY = "store_user";
const API_ORIGIN = requirePublicApiUrl();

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
        const { data } = await axios.get(`${API_ORIGIN}/api/auth/me`, {
          headers: hydrateAuthHeaders(),
          withCredentials: true,
        });
        const u = data.user;
        const normalized = normalizeUser(u);
        setUser(normalized);
        localStorage.setItem(USER_KEY, JSON.stringify(normalized));
        const onAdmin =
          typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
        setToken(
          onAdmin
            ? localStorage.getItem(ADMIN_TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY)
            : localStorage.getItem(TOKEN_KEY),
        );
      } catch {
        const onAdmin =
          typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        if (!onAdmin) {
          setUser(null);
          setToken(null);
        }
      } finally {
        setIsLoading(false);
      }
    }
    hydrate();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await loginRequest(email, password);
    const normalized = normalizeUser(data.user);
    if (data.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    setUser(normalized);
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(`${API_ORIGIN}/api/auth/logout`);
    } catch {
      /* still clear client state */
    }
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

  const setSession = useCallback((nextUser: StoreUser, tokenFromBody?: string | null) => {
    if (tokenFromBody) {
      localStorage.setItem(TOKEN_KEY, tokenFromBody);
      setToken(tokenFromBody);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  return (
    <StoreAuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn: !!user,
        isLoading,
        login,
        logout,
        updateUser,
        setSession,
      }}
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
