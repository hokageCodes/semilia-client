"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LucideLoader2 } from "lucide-react";

/**
 * Only renders children when an admin JWT exists. Avoids flashing the shell/sidebar
 * for unauthenticated visitors (localStorage is checked after mount).
 */
export default function AdminAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    setAllowed(true);
  }, [router]);

  if (!allowed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
        <LucideLoader2
          className="h-10 w-10 animate-spin text-primary"
          aria-hidden
        />
        <p className="mt-4 font-sans text-sm text-muted-foreground tracking-wide">
          Loading admin…
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
