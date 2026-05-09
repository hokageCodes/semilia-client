export type DevBearerKey = "store_token" | "admin_token";

/**
 * Development fallback: when the storefront and API run on different origins, browsers may not
 * send SameSite=Lax cookies. Production uses httpOnly cookies only (no localStorage JWT).
 */
export function devBearerHeaders(key: DevBearerKey): Record<string, string> {
  if (typeof window === "undefined") return {};
  if (process.env.NODE_ENV === "production") return {};
  const t = localStorage.getItem(key);
  return t ? { Authorization: `Bearer ${t}` } : {};
}
