export type DevBearerKey = "store_token" | "admin_token";

/** Attach Bearer token when present (any environment). Complements httpOnly cookie for split-domain setups. */
export function devBearerHeaders(key: DevBearerKey): Record<string, string> {
  if (typeof window === "undefined") return {};
  const t = localStorage.getItem(key);
  return t ? { Authorization: `Bearer ${t}` } : {};
}

/**
 * Session hydrate for GET /api/auth/me: on /admin/* prefer admin JWT (store token is usually empty there).
 * Storefront never sends admin_token first — avoids showing the wrong user on the shop.
 */
export function hydrateAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const path = window.location.pathname;
  if (path.startsWith("/admin")) {
    const admin = localStorage.getItem("admin_token");
    if (admin) return { Authorization: `Bearer ${admin}` };
    const store = localStorage.getItem("store_token");
    return store ? { Authorization: `Bearer ${store}` } : {};
  }
  const store = localStorage.getItem("store_token");
  return store ? { Authorization: `Bearer ${store}` } : {};
}
