"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { LucideLoader2 } from "lucide-react";
import { devBearerHeaders } from "../../lib/api/devBearer";

/**
 * Verifies admin session with the API (httpOnly cookie + optional dev Bearer).
 * Avoids trusting localStorage alone.
 */
export default function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL;
        const { data } = await axios.get(`${base}/api/auth/me`, {
          headers: devBearerHeaders("admin_token"),
        });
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
