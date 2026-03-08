"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
    }
  }, [router]);

  return (
    <div className="p-8">
      <h1 className="font-heading text-3xl font-bold text-secondary mb-1">Dashboard</h1>
      <p className="text-sm text-muted-foreground font-sans">Welcome back to Semilia Luxury Admin.</p>
    </div>
  );
}
