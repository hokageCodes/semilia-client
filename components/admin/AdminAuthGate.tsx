"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LucideLoader2 } from "lucide-react";
import {
  clearAdminToken,
  fetchAdminMe,
  getAdminToken,
  isAdminRole,
} from "../../lib/api/adminAuth";

/**
 * Verifies admin session with the API (Bearer + httpOnly cookie).
 */
export default function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setError(null);

      if (!getAdminToken()) {
        if (!cancelled) router.replace("/admin/login");
        return;
      }

      try {
        const data = await fetchAdminMe({ retries: 1 });
        if (cancelled) return;
        if (!isAdminRole(data.user?.role)) {
          clearAdminToken();
          router.replace("/admin/login");
          return;
        }
        setAllowed(true);
      } catch (err) {
        if (cancelled) return;
        clearAdminToken();
        const msg =
          err && typeof err === "object" && "response" in err
            ? (err as { response?: { data?: { message?: string }; status?: number } }).response
                ?.data?.message ||
              `Session check failed (${(err as { response?: { status?: number } }).response?.status ?? "network"})`
            : err instanceof Error
              ? err.message
              : "Session check failed";
        setError(msg);
        router.replace("/admin/login");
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
        <p className="mt-4 font-sans text-sm text-muted-foreground tracking-wide">
          {error ? error : "Loading admin…"}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
