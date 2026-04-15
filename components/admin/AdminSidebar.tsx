"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  BarChart2,
  Mail,
  Settings,
  LogOut,
  Layers,
  BookOpen,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: ShoppingBag },
  { label: "Collections", href: "/admin/collections", icon: Layers },
  { label: "Logbook", href: "/admin/logbook", icon: BookOpen },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart2 },
  { label: "Newsletter", href: "/admin/newsletter", icon: Mail },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("admin_token");
    router.replace("/admin/login");
  }

  return (
    <aside className="flex flex-col h-screen w-64 bg-white border-r border-border fixed left-0 top-0 z-50 shadow-card">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-7 border-b border-border">
        <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center flex-shrink-0 overflow-hidden">
          <Image
            src="/semilia-logo-nobg.png"
            alt="Semilia"
            width={32}
            height={32}
            className="object-contain"
          />
        </div>
        <div className="leading-tight">
          <p className="font-heading text-base font-bold text-secondary tracking-wider uppercase">
            Semilia
          </p>
          <p className="text-[10px] font-sans text-primary font-semibold tracking-[0.18em] uppercase">
            Luxury Admin
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (pathname && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-md text-sm font-sans font-medium
                transition-all duration-200 group relative
                ${active
                  ? "bg-primary/10 text-primary border-l-[3px] border-primary pl-[13px]"
                  : "text-secondary-light hover:bg-muted hover:text-secondary border-l-[3px] border-transparent pl-[13px]"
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

        {/* Divider */}
        <div className="pt-4 pb-2">
          <div className="h-px bg-border" />
        </div>

        <Link
          href="/admin/settings"
          className={`
            flex items-center gap-3 px-4 py-3 rounded-md text-sm font-sans font-medium
            transition-all duration-200 group relative
            ${pathname && pathname.startsWith("/admin/settings")
              ? "bg-primary/10 text-primary border-l-[3px] border-primary pl-[13px]"
              : "text-secondary-light hover:bg-muted hover:text-secondary border-l-[3px] border-transparent pl-[13px]"
            }
          `}
        >
          <Settings
            size={18}
            className={`flex-shrink-0 transition-colors duration-200 ${
              pathname && pathname.startsWith("/admin/settings")
                ? "text-primary"
                : "text-muted-foreground group-hover:text-secondary"
            }`}
          />
          Settings
        </Link>
      </nav>

      {/* User profile + logout */}
      <div className="px-4 py-5 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-heading font-bold text-secondary-light">A</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-sans font-semibold text-secondary truncate">Admin</p>
            <p className="text-[10px] font-sans text-muted-foreground tracking-widest uppercase truncate">Director</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-muted-foreground hover:text-destructive transition-colors duration-200 flex-shrink-0"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
