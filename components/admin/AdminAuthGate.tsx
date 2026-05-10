"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { LucideLoader2 } from "lucide-react";
import { devBearerHeaders } from "../../lib/api/devBearer";
import { requirePublicApiUrl } from "../../lib/api/publicApiUrl";

async function fetchMe(retries: number): Promise<{ user: { role?: string } }> {
  const base = requirePublicApiUrl();
  const headers = devBearerHeaders("admin_token");
  try {
    const { data } = await axios.get(`${base}/api/auth/me`, {
      headers,
      withCredentials: true,
      timeout: 20_000,
    });
    return data;
  } catch (err) {
    if (retries > 0 && typeof window !== "undefined") {
      await new Promise((r) => setTimeout(r, 350));
      const { data } = await axios.get(`${base}/api/auth/me`, {
        headers,
        withCredentials: true,
        timeout: 20_000,
      });
      return data;
    }
    throw err;
  }
}

/**
 * Verifies admin session with the API (Bearer + httpOnly cookie).
 */
export default function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchMe(1);
        if (cancelled) return;
        if (data.user?.role !== "admin") {
          router.replace("/admin/login");
          return;
        }
        setAllowed(true);
      } catch {
        if (!cancelled) router.replace("/admin/login");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!allowed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
        <LucideLoader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
        <p className="mt-4 font-sans text-sm text-muted-foreground tracking-wide">Loading admin…</p>
      </div>
    );
  }

  return <>{children}</>;
}
