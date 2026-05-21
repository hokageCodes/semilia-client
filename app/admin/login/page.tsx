"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminLoginForm from "../../../components/forms/AdminLoginForm";
import { getAdminToken, verifyAdminSession } from "../../../lib/api/adminAuth";

export default function AdminLoginPage() {
  const router = useRouter();

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    let cancelled = false;
    verifyAdminSession(token)
      .then(() => {
        if (!cancelled) router.replace("/admin/dashboard");
      })
      .catch(() => {
        /* stale token — stay on login */
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-lg text-center space-y-4 mb-10 md:mb-12">
        <p className="font-sans text-xs md:text-sm uppercase tracking-[0.28em] text-primary font-semibold">
          Semilia
        </p>
        <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl text-secondary leading-tight">
          Admin
        </h1>
        <p className="font-sans text-lg md:text-xl text-secondary-light max-w-md mx-auto leading-relaxed">
          Sign in to manage products, orders, and the storefront experience.
        </p>
      </div>
      <AdminLoginForm />
    </div>
  );
}
