export type DevBearerKey = "store_token" | "admin_token";

/** Attach Bearer token when present (any environment). Complements httpOnly cookie for split-domain setups. */
export function devBearerHeaders(key: DevBearerKey): Record<string, string> {
  if (typeof window === "undefined") return {};
  const t = localStorage.getItem(key);
  return t ? { Authorization: `Bearer ${t}` } : {};
}
