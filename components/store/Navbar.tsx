"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, X, LayoutDashboard, Package, LogOut, ChevronDown } from "lucide-react";
import SearchDropdown from "./SearchDropdown";
import { useCart } from "../../lib/CartContext";
import { useStoreAuth } from "../../lib/StoreAuthContext";
import { useCurrency, CURRENCIES } from "../../lib/CurrencyContext";

type NavItem =
  | { label: string; href: string; children?: never }
  | { label: string; href?: never; children: { label: string; href: string }[] };

const NAV_LINKS: NavItem[] = [
  { label: "NEW ARRIVALS", href: "/new-in" },
  {
    label: "DRESSES",
    children: [
      { label: "ADIRE DRESSES", href: "/products?category=dresses&sub=adire-dresses" },
      { label: "MIDI DRESSES", href: "/products?category=dresses&sub=midi-dresses" },
      { label: "MAXI DRESSES", href: "/products?category=dresses&sub=maxi-dresses" },
      { label: "MINI DRESSES", href: "/products?category=dresses&sub=mini-dresses" },
      { label: "OFFICE FASHION", href: "/products?category=dresses&sub=office-fashion" },
    ],
  },
  {
    label: "TOPS",
    children: [
      { label: "ADIRE TOPS", href: "/products?category=tops&sub=adire-tops" },
      { label: "CASUAL TOPS", href: "/products?category=tops&sub=casual-tops" },
      { label: "BLOUSES", href: "/products?category=tops&sub=blouses" },
      { label: "CROP TOPS", href: "/products?category=tops&sub=crop-tops" },
    ],
  },
  {
    label: "CO-ORDS",
    children: [
      { label: "ADIRE CO-ORDS", href: "/products?category=co-ords&sub=adire-co-ords" },
      { label: "CASUAL CO-ORDS", href: "/products?category=co-ords&sub=casual-co-ords" },
      { label: "FORMAL CO-ORDS", href: "/products?category=co-ords&sub=formal-co-ords" },
    ],
  },
  {
    label: "MEN OUTFITS",
    children: [
      { label: "ADIRE OUTFITS", href: "/products?category=men&sub=adire-outfits" },
      { label: "ADIRE PANTS", href: "/products?category=men&sub=adire-pants" },
      { label: "CASUAL WEAR", href: "/products?category=men&sub=casual-wear" },
      { label: "FORMAL WEAR", href: "/products?category=men&sub=formal-wear" },
    ],
  },
  { label: "ABOUT US", href: "/about" },
  { label: "CONTACT US", href: "/contact" },
];

const USER_MENU = [
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "My Orders", href: "/account/orders", icon: Package },
];

export default function Navbar() {
  const { openCart, totalItems } = useCart();
  const { user, isLoggedIn, logout } = useStoreAuth();
  const { currency, setCurrency } = useCurrency();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const activeCurrency = CURRENCIES.find((c) => c.code === currency)!;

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

              {/* Currency selector */}
              <div ref={currencyRef} className="relative">
                <button
                  onClick={() => setCurrencyOpen((v) => !v)}
                  className={`flex items-center gap-1 font-sans text-[10px] uppercase tracking-widest transition-colors ${currencyOpen ? "text-primary" : "text-white/60 hover:text-primary"}`}
                  aria-label="Select currency"
                >
                  <span>{activeCurrency.symbol}</span>
                  <span className="hidden sm:inline">{activeCurrency.code}</span>
                  <ChevronDown size={11} className={`transition-transform duration-150 ${currencyOpen ? "rotate-180" : ""}`} />
                </button>

                {currencyOpen && (
                  <div className="absolute top-full right-0 mt-3 w-36 bg-secondary border border-white/10 rounded-md shadow-2xl z-[200] overflow-hidden">
                    <div className="px-3 py-2 border-b border-white/8">
                      <p className="font-sans text-[9px] uppercase tracking-widest text-white/25">Currency</p>
                    </div>
                    {CURRENCIES.map((cur) => (
                      <button
                        key={cur.code}
                        onClick={() => { setCurrency(cur.code); setCurrencyOpen(false); }}
                        className={`flex items-center justify-between w-full px-3 py-2.5 font-sans text-xs transition-colors ${
                          currency === cur.code
                            ? "text-primary bg-white/5"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <span>{cur.symbol} {cur.code}</span>
                        {currency === cur.code && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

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
                        <div className="px-4 py-3 border-b border-white/8">
                          <p className="font-sans text-[10px] uppercase tracking-widest text-white/30 mb-0.5">Signed in as</p>
                          <p className="font-sans text-xs text-white/70 truncate">{user?.email}</p>
                        </div>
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
          className="nav-overlay-in fixed inset-0 z-[100] flex flex-col bg-secondary overflow-hidden"
          style={{ height: "100dvh" }}
        >
          {/* Top bar — reduced padding */}
          <div className="flex-shrink-0 flex items-center justify-between px-4 sm:px-5 lg:px-8 py-1 border-b border-white/10">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <Image
                src="/semilia-logo-nobg.png"
                alt="Semilia"
                width={120}
                height={44}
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
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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
            {NAV_LINKS.map((link, i) => {
              const delay = `${0.08 + i * 0.07}s`;
              if (link.children) {
                const isOpen = openCategory === link.label;
                return (
                  <div
                    key={link.label}
                    className="nav-item-reveal border-b border-white/8 last:border-0"
                    style={{ animationDelay: delay }}
                  >
                    <button
                      onClick={() => setOpenCategory(isOpen ? null : link.label)}
                      className="group flex items-baseline gap-3 sm:gap-4 py-2 w-full text-left"
                    >
                      <span className="text-white/20 font-sans text-[10px] tabular-nums w-5 flex-shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white group-hover:text-primary transition-colors leading-tight flex-1">
                        {link.label}
                      </span>
                      <ChevronDown
                        size={20}
                        className={`text-white/40 flex-shrink-0 self-center transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pl-8 pb-3 flex flex-col gap-1">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => { setMenuOpen(false); setOpenCategory(null); }}
                            className="font-sans text-sm tracking-widest text-white/50 hover:text-primary transition-colors py-1.5"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="nav-item-reveal group flex items-baseline gap-3 sm:gap-4 py-2 border-b border-white/8 last:border-0"
                  style={{ animationDelay: delay }}
                >
                  <span className="text-white/20 font-sans text-[10px] tabular-nums w-5 flex-shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white group-hover:text-primary transition-colors leading-tight">
                    {link.label}
                  </span>
                </Link>
              );
            })}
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
