"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoreAuthProvider } from "../../lib/StoreAuthContext";
import { CartProvider } from "../../lib/CartContext";
import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <StoreAuthProvider>
      <CartProvider>
        <div className="min-h-screen bg-[#f9f8f7] flex flex-col">

          {/* Minimal account header */}
          <header className="bg-white border-b border-border">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between">
              <Link href="/" className="flex-shrink-0">
                <Image
                  src="/semilia-logo-nobg.png"
                  alt="Semilia"
                  width={110}
                  height={38}
                  className="object-contain"
                  priority
                />
              </Link>

              <Link
                href="/"
                className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-secondary/50 hover:text-secondary transition-colors"
              >
                <ArrowLeft size={11} />
                Back to Store
              </Link>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1">
            {children}
          </main>

        </div>
      </CartProvider>
    </StoreAuthProvider>
  );
}
