import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

export const ADMIN_TOKEN_KEY = "admin_token";

export function isAdminRole(role: unknown): boolean {
  return String(role ?? "")
    .trim()
    .toLowerCase() === "admin";
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function saveAdminToken(token: string): void {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export type AdminMeUser = {
  _id: string;
  name: string;
  email: string;
  role: string;
};

/** Verify admin JWT with the API. Pass token when it was just issued (before localStorage). */
export async function fetchAdminMe(options?: {
  token?: string;
  retries?: number;
}): Promise<{ user: AdminMeUser }> {
  const base = requirePublicApiUrl();
  const token = options?.token ?? getAdminToken();
  const headers = token
    ? { Authorization: `Bearer ${token}` }
    : devBearerHeaders(ADMIN_TOKEN_KEY);
  const retries = options?.retries ?? 1;

  try {
    const { data } = await axios.get<{ user: AdminMeUser }>(`${base}/api/auth/me`, {
      headers,
      withCredentials: true,
      timeout: 20_000,
    });
    return data;
  } catch (err) {
    if (retries > 0) {
      await new Promise((r) => setTimeout(r, 350));
      const { data } = await axios.get<{ user: AdminMeUser }>(`${base}/api/auth/me`, {
        headers,
        withCredentials: true,
        timeout: 20_000,
      });
      return data;
    }
    throw err;
  }
}

export async function verifyAdminSession(token?: string): Promise<AdminMeUser> {
  const data = await fetchAdminMe({ token, retries: 1 });
  if (!isAdminRole(data.user?.role)) {
    throw new Error("This account is not an admin.");
  }
  return data.user;
}
