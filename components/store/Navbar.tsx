"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard, Package, LogOut } from "lucide-react";
import SearchDropdown from "./SearchDropdown";
import { useCart } from "../../lib/CartContext";
import { useStoreAuth } from "../../lib/StoreAuthContext";

const NAV_LINKS = [
  { label: "New In", href: "/new-in" },
  { label: "Women", href: "/products?category=Women" },
  { label: "Men", href: "/products?category=Men" },
  { label: "Kids", href: "/products?category=Kids" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const USER_MENU = [
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "My Orders", href: "/account/orders", icon: Package },
];

export default function Navbar() {
  const { openCart, totalItems } = useCart();
  const { user, isLoggedIn, logout } = useStoreAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-secondary backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 sm:h-18">

            {/* Left: Logo */}
            <Link href="/" className="flex-shrink-0">
              <Image
                src="/semilia-logo-nobg.png"
                alt="Semilia"
                width={130}
                height={46}
                className="object-contain sm:w-[150px] lg:w-[160px]"
                priority
              />
            </Link>

            {/* Right: Icons + Hamburger */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={() => setSearchOpen((v) => !v)}
                className={`transition-colors ${searchOpen ? "text-primary" : "text-white/70 hover:text-primary"}`}
                aria-label={searchOpen ? "Close search" : "Search"}
              >
                {searchOpen ? <X size={20} /> : <Search size={20} />}
              </button>
              <button
                onClick={openCart}
                className="relative text-white/70 hover:text-primary transition-colors"
                aria-label="Open bag"
              >
                <ShoppingBag size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-secondary text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                    {totalItems > 9 ? "9+" : totalItems}
                  </span>
                )}
              </button>
              {/* User menu */}
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className={`text-white/70 hover:text-primary transition-colors ${userMenuOpen ? "text-primary" : ""}`}
                  aria-label="Account"
                >
                  <User size={20} />
                </button>

                {userMenuOpen && (
                  <div className="absolute top-full right-0 mt-3 w-56 bg-secondary border border-white/10 rounded-md shadow-2xl z-[200] overflow-hidden">
                    {isLoggedIn ? (
                      <>
                        {/* Logged-in header */}
                        <div className="px-4 py-3 border-b border-white/8">
                          <p className="font-sans text-[10px] uppercase tracking-widest text-white/30 mb-0.5">Signed in as</p>
                          <p className="font-sans text-xs text-white/70 truncate">{user?.email}</p>
                        </div>

                        {/* Links */}
                        <ul>
                          {USER_MENU.map(({ label, href, icon: Icon }) => (
                            <li key={href}>
                              <Link
                                href={href}
                                onClick={() => setUserMenuOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 text-sm font-sans text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                              >
                                <Icon size={14} className="text-white/40 flex-shrink-0" />
                                {label}
                              </Link>
                            </li>
                          ))}
                        </ul>

                        {/* Logout */}
                        <div className="border-t border-white/8">
                          <button
                            onClick={() => { logout(); setUserMenuOpen(false); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-sans text-white/50 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <LogOut size={14} className="flex-shrink-0" />
                            Logout
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* Guest header */}
                        <div className="px-4 py-3 border-b border-white/8">
                          <p className="font-sans text-[10px] uppercase tracking-widest text-white/30">My Account</p>
                        </div>
                        <Link
                          href="/user-login"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3.5 text-sm font-sans text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <User size={14} className="text-white/40 flex-shrink-0" />
                          Sign In
                        </Link>
                      </>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => setMenuOpen(true)}
                className="text-white/70 hover:text-primary transition-colors ml-1"
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
            </div>
          </div>

          {/* Inline search bar */}
          {searchOpen && (
            <div className="pb-4 pt-1 flex items-center gap-2">
              <div className="flex-1">
                <SearchDropdown
                  autoFocus
                  size="sm"
                  onClose={() => setSearchOpen(false)}
                />
              </div>
              <button
                onClick={() => setSearchOpen(false)}
                className="text-white/40 hover:text-white transition-colors flex-shrink-0 p-1"
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Full-screen overlay menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-secondary overflow-hidden"
          style={{ height: "100dvh" }}
        >
          {/* Top bar */}
          <div className="flex-shrink-0 flex items-center justify-between px-6 sm:px-8 lg:px-16 py-2 border-b border-white/10">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <Image
                src="/semilia-logo-nobg.png"
                alt="Semilia"
                width={140}
                height={50}
                className="object-contain brightness-0 invert opacity-90"
              />
            </Link>
            <button
              onClick={() => setMenuOpen(false)}
              className="text-white/60 hover:text-primary transition-colors p-1"
              aria-label="Close menu"
            >
              <X size={24} />
            </button>
          </div>

          {/* Auth strip */}
          <div className="flex-shrink-0 px-6 sm:px-8 lg:px-16 py-4 border-b border-white/10">
            {isLoggedIn ? (
              /* Mobile: stacked. Desktop: side-by-side */
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                {/* User identity */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="font-sans text-sm font-semibold text-primary uppercase leading-none">
                      {user?.name?.[0] ?? user?.email?.[0] ?? "U"}
                    </span>
                  </div>
                  <div className="min-w-0">
                    {user?.name && (
                      <p className="font-sans text-sm text-white/80 font-medium leading-tight truncate">
                        {user.name}
                      </p>
                    )}
                    <p className="font-sans text-[11px] text-white/40 truncate leading-tight">
                      {user?.email}
                    </p>
                  </div>
                </div>

                {/* Action links */}
                <div className="flex items-center gap-0.5 flex-shrink-0">
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-white/50 hover:text-white transition-colors px-3 py-1.5 rounded-sm hover:bg-white/5"
                  >
                    <LayoutDashboard size={11} />
                    Dashboard
                  </Link>
                  <span className="text-white/15 text-xs select-none px-0.5">|</span>
                  <Link
                    href="/account/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-white/50 hover:text-white transition-colors px-3 py-1.5 rounded-sm hover:bg-white/5"
                  >
                    <Package size={11} />
                    Orders
                  </Link>
                  <span className="text-white/15 text-xs select-none px-0.5">|</span>
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-white/35 hover:text-red-400 transition-colors px-3 py-1.5 rounded-sm hover:bg-white/5"
                  >
                    <LogOut size={11} />
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-white/25 mb-0.5">My Account</p>
                  <p className="font-sans text-xs text-white/40">Sign in to access your orders & wishlist</p>
                </div>
                <Link
                  href="/user-login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-shrink-0 flex items-center gap-2 font-sans text-[10px] uppercase tracking-widest text-primary border border-primary/30 hover:border-primary hover:bg-primary/10 transition-colors px-4 py-2"
                >
                  <User size={12} />
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Nav links — scrollable if needed */}
          <nav className="flex-1 overflow-y-auto flex flex-col justify-center px-6 sm:px-8 lg:px-16 py-0 min-h-0">
            {NAV_LINKS.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="group flex items-baseline gap-3 sm:gap-4 py-2 border-b border-white/8 last:border-0"
              >
                <span className="text-white/20 font-sans text-[10px] tabular-nums w-5 flex-shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white group-hover:text-primary transition-colors leading-tight">
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Bottom: search bar */}
          <div className="flex-shrink-0 px-6 sm:px-8 lg:px-16 py-3 border-t border-white/10 flex flex-col items-center gap-2">
            <p className="text-white/30 text-[10px] font-sans uppercase tracking-widest">
              What are you looking for?
            </p>
            <div className="w-full max-w-xl">
              <SearchDropdown
                size="lg"
                showButton
                dropUp
                onClose={() => setMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
