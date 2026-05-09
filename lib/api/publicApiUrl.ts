/**
 * NEXT_PUBLIC_* is inlined at build time. Call from client code only after mount if you need runtime checks.
 */
export function requirePublicApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw || raw === "undefined") {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not set. In your hosting dashboard (e.g. Vercel), add it to the storefront project env vars: your API origin with no trailing slash (https://your-api.vercel.app), then redeploy the client.",
    );
  }
  try {
    const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
    return u.origin.replace(/\/+$/, "");
  } catch {
    throw new Error(`NEXT_PUBLIC_API_URL is invalid: "${raw}". Use a full URL like https://api.example.com`);
  }
}
