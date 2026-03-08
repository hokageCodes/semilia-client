"use client";

import Navbar from "../../components/store/Navbar";
import Footer from "../../components/store/Footer";
import CartDrawer from "../../components/store/CartDrawer";
import { CartProvider } from "../../lib/CartContext";
import { StoreAuthProvider } from "../../lib/StoreAuthContext";
import type { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <StoreAuthProvider>
      <CartProvider>
        <div className="min-h-screen flex flex-col bg-background">
          <Navbar />
          <main className="flex-1 pt-16 sm:pt-18">{children}</main>
          <Footer />
        </div>
        <CartDrawer />
      </CartProvider>
    </StoreAuthProvider>
  );
}
