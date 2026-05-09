"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ShoppingBag, User, Menu, X, ChevronDown, LayoutDashboard, Package, LogOut } from "lucide-react";
import SearchDropdown from "./SearchDropdown";
import { useCart } from "../../lib/CartContext";
import { useStoreAuth } from "../../lib/StoreAuthContext";
import { useCurrency, CURRENCIES } from "../../lib/CurrencyContext";

type NavItem =
  | { label: string; href: string; children?: never }
  | { label: string; href?: never; children: { label: string; href: string }[] };

const NAV_LINKS: NavItem[] = [
  { label: "NEW ARRIVALS", href: "/new-in" },
  { label: "FEMALE", href: "/products?category=Female" },
  { label: "MALE", href: "/products?category=Male" },
  {
    label: "DRESSES",
    children: [
      { label: "ADIRE DRESSES", href: "/products?category=Women&sub=adire-dresses" },
      { label: "MIDI DRESSES", href: "/products?category=Women&sub=midi-dresses" },
      { label: "MAXI DRESSES", href: "/products?category=Women&sub=maxi-dresses" },
      { label: "MINI DRESSES", href: "/products?category=Women&sub=mini-dresses" },
      { label: "OFFICE FASHION", href: "/products?category=Women&sub=office-fashion" },
    ],
  },
  {
    label: "TOPS",
    children: [
      { label: "ADIRE TOPS", href: "/products?category=Women&sub=adire-tops" },
      { label: "CASUAL TOPS", href: "/products?category=Women&sub=casual-tops" },
      { label: "BLOUSES", href: "/products?category=Women&sub=blouses" },
      { label: "CROP TOPS", href: "/products?category=Women&sub=crop-tops" },
    ],
  },
  {
    label: "CO-ORDS",
    children: [
      { label: "ADIRE CO-ORDS", href: "/products?category=Women&sub=adire-co-ords" },
      { label: "CASUAL CO-ORDS", href: "/products?category=Women&sub=casual-co-ords" },
      { label: "FORMAL CO-ORDS", href: "/products?category=Women&sub=formal-co-ords" },
    ],
  },
  {
    label: "MEN OUTFITS",
    children: [
      { label: "ADIRE OUTFITS", href: "/products?category=Men&sub=adire-outfits" },
      { label: "ADIRE PANTS", href: "/products?category=Men&sub=adire-pants" },
      { label: "CASUAL WEAR", href: "/products?category=Men&sub=casual-wear" },
      { label: "FORMAL WEAR", href: "/products?category=Men&sub=formal-wear" },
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
          className="nav-overlay-in fixed inset-0 z-[100] flex flex-col bg-white overflow-hidden"
          style={{ height: "100dvh" }}
        >
          {/* Top bar */}
          <div className="flex-shrink-0 flex items-center justify-between px-6 sm:px-8 lg:px-12 py-4 border-b border-secondary/8">
            <Link href="/" onClick={() => setMenuOpen(false)}>
              <Image
                src="/semilia-logo-nobg.png"
                alt="Semilia"
                width={110}
                height={40}
                className="object-contain"
              />
            </Link>
            <div className="flex items-center gap-5">
              {isLoggedIn ? (
                <div className="flex items-center gap-4">
                  <span className="font-sans text-xs text-secondary/50 hidden sm:block">
                    {user?.name?.split(" ")[0] ?? user?.email}
                  </span>
                  <Link href="/account" onClick={() => setMenuOpen(false)} className="font-sans text-[10px] uppercase tracking-widest text-secondary/50 hover:text-secondary transition-colors">
                    Account
                  </Link>
                  <button onClick={() => { logout(); setMenuOpen(false); }} className="font-sans text-[10px] uppercase tracking-widest text-secondary/30 hover:text-red-500 transition-colors">
                    <span className="sr-only">Logout</span>
                    Logout
                  </button>
                </div>
              ) : (
                <Link href="/user-login" onClick={() => setMenuOpen(false)} className="font-sans text-[10px] uppercase tracking-widest text-primary hover:text-primary/70 transition-colors">
                  Sign In
                </Link>
              )}
              <button
                onClick={() => setMenuOpen(false)}
                className="text-secondary/50 hover:text-secondary transition-colors"
                aria-label="Close menu"
              >
                <X size={22} />
              </button>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex-1 overflow-y-auto px-6 sm:px-8 lg:px-12 py-6">
            {NAV_LINKS.map((link, i) => {
              const delay = `${0.05 + i * 0.05}s`;
              if (link.children) {
                const isOpen = openCategory === link.label;
                return (
                  <div
                    key={link.label}
                    className="nav-item-reveal border-b border-secondary/8 last:border-0"
                    style={{ animationDelay: delay }}
                  >
                    <button
                      onClick={() => setOpenCategory(isOpen ? null : link.label)}
                      className="group flex items-center justify-between w-full py-4 text-left"
                    >
                      <span className="font-serif text-2xl sm:text-3xl text-secondary group-hover:text-primary transition-colors leading-tight">
                        {link.label}
                      </span>
                      <ChevronDown
                        size={16}
                        className={`text-secondary/30 flex-shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-4 flex flex-wrap gap-2">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => { setMenuOpen(false); setOpenCategory(null); }}
                            className="inline-flex items-center px-3 py-1.5 rounded-full border border-secondary/15 font-sans text-xs text-secondary/60 hover:border-primary hover:text-secondary transition-all"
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
                  className="nav-item-reveal group flex items-center py-4 border-b border-secondary/8 last:border-0"
                  style={{ animationDelay: delay }}
                >
                  <span className="font-serif text-2xl sm:text-3xl text-secondary group-hover:text-primary transition-colors leading-tight">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom strip */}
          <div className="flex-shrink-0 px-6 sm:px-8 lg:px-12 py-4 border-t border-secondary/8 flex items-center justify-between">
            <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/25">
              Semilia · by Tailorgirl Fashion
            </p>
            <button
              onClick={() => { setMenuOpen(false); setSearchOpen(true); }}
              className="flex items-center gap-2 font-sans text-[10px] uppercase tracking-widest text-secondary/40 hover:text-secondary transition-colors"
            >
              <Search size={13} />
              Search
            </button>
          </div>
        </div>
      )}
    </>
  );
}
