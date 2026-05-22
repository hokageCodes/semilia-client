"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Mail,
  Coins,
  LogOut,
  Layers,
  BookOpen,
  X,
} from "lucide-react";
import axios from "axios";
import { clearAdminSession } from "../../lib/api/adminAuth";
import { useStoreAuth } from "../../lib/StoreAuthContext";

function UserProfileSection({ onLogout }: { onLogout: () => void }) {
  const { user } = useStoreAuth();
  const initial = user?.name?.[0]?.toUpperCase() || "A";
  return (
    <div className="px-4 py-5 border-t border-border">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
          <span className="text-sm font-heading font-bold text-secondary-light">{initial}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-sans font-semibold text-secondary truncate">{user?.name || "Admin"}</p>
          <p className="text-[10px] font-sans text-muted-foreground tracking-widest uppercase truncate">
            {user?.role || "Director"}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="text-muted-foreground hover:text-destructive transition-colors duration-200 flex-shrink-0 p-1"
          title="Logout"
          aria-label="Log out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </div>
  );
}

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: ShoppingBag },
  { label: "Collections", href: "/admin/collections", icon: Layers },
  { label: "Logbook", href: "/admin/logbook", icon: BookOpen },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Newsletter", href: "/admin/newsletter", icon: Mail },
  { label: "FX Rates", href: "/admin/fx-rates", icon: Coins },
];

type AdminSidebarProps = {
  open: boolean;
  onClose: () => void;
};

export default function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`);
    } catch {
      /* still clear client */
    }
    clearAdminSession();
    router.replace("/admin/login");
  }

  return (
    <aside
      id="admin-sidebar"
      aria-label="Admin navigation"
      className={`
        fixed inset-y-0 left-0 z-50 flex w-[min(17rem,88vw)] max-w-[17rem] flex-col
        border-r border-border bg-white shadow-card
        transition-transform duration-200 ease-out
        lg:z-40 lg:w-64 lg:max-w-none lg:translate-x-0
        ${open ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      {/* Logo + mobile close */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary">
            <Image
              src="/semilia-logo-nobg.png"
              alt="Semilia"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-heading text-base font-bold uppercase tracking-wider text-secondary">
              Semilia
            </p>
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.18em] text-primary">
              Luxury Admin
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex-shrink-0 rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-secondary lg:hidden"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 sm:py-6">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (pathname && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`
                group relative flex items-center gap-3 rounded-md px-4 py-3 text-sm font-sans font-medium
                transition-all duration-200
                ${
                  active
                    ? "border-l-[3px] border-primary bg-primary/10 pl-[13px] text-primary"
                    : "border-l-[3px] border-transparent pl-[13px] text-secondary-light hover:bg-muted hover:text-secondary"
                }
              `}
            >
              <Icon
                size={18}
                className={`flex-shrink-0 transition-colors duration-200 ${
                  active ? "text-primary" : "text-muted-foreground group-hover:text-secondary"
                }`}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <UserProfileSection onLogout={handleLogout} />
    </aside>
  );
}
