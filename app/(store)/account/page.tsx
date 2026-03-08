"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Package, LogOut, User, ArrowRight } from "lucide-react";
import { useStoreAuth } from "../../../lib/StoreAuthContext";

export default function AccountPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, logout } = useStoreAuth();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      router.replace("/user-login?redirect=/account");
    }
  }, [isLoading, isLoggedIn, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  function handleLogout() {
    logout();
    router.push("/");
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-1">
          My Account
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl text-secondary">
          Welcome back, {user.name.split(" ")[0]}.
        </h1>
      </div>

      {/* Profile card */}
      <div className="bg-white border border-border rounded-xl p-6 flex items-center gap-5 mb-6">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
          <span className="font-sans text-lg font-bold text-white">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-sans text-base font-semibold text-secondary truncate">{user.name}</p>
          <p className="font-sans text-sm text-muted-foreground truncate">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <User size={14} className="text-muted-foreground" />
          <span className="font-sans text-xs text-muted-foreground capitalize">{user.role}</span>
        </div>
      </div>

      {/* Nav cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link
          href="/account/orders"
          className="group bg-white border border-border rounded-xl p-5 flex items-center gap-4 hover:border-secondary/40 hover:shadow-sm transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-secondary/5 flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/10 transition-colors">
            <Package size={18} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="font-sans text-sm font-semibold text-secondary">My Orders</p>
            <p className="font-sans text-xs text-muted-foreground mt-0.5">Track and view your order history</p>
          </div>
          <ArrowRight size={14} className="text-muted-foreground group-hover:text-secondary transition-colors" />
        </Link>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-2 font-sans text-sm text-muted-foreground hover:text-destructive transition-colors"
      >
        <LogOut size={14} />
        Sign out
      </button>
    </div>
  );
}
