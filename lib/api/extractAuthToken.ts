/** Pull JWT from API login/register bodies (handles minor shape differences). */
export function extractAuthToken(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const b = body as Record<string, unknown>;
  const nested =
    b.data && typeof b.data === "object"
      ? (b.data as Record<string, unknown>)
      : undefined;
  const raw = b.token ?? b.accessToken ?? nested?.token ?? nested?.accessToken;
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 20 ? trimmed : undefined;
}
