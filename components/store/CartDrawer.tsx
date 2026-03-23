"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { useCart } from "../../lib/CartContext";
import { useCurrency } from "../../lib/CurrencyContext";

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQty, totalItems, subtotal } = useCart();
  const { formatPrice } = useCurrency();

  // Lock body scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeCart(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [closeCart]);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className={`fixed inset-0 z-[110] bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm z-[120] bg-secondary flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={17} className="text-primary" />
            <h2 className="font-serif text-xl text-white">Your Semilia Bag</h2>
            {totalItems > 0 && (
              <span className="text-[10px] font-sans font-bold text-secondary bg-primary rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="text-white/50 hover:text-primary transition-colors"
            aria-label="Close bag"
          >
            <X size={22} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center h-full px-8 text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-2">
                <ShoppingBag size={28} className="text-white/20" />
              </div>
              <p className="font-serif text-2xl text-white/60">Your bag is empty</p>
              <p className="font-sans text-xs text-white/30 leading-relaxed max-w-[220px]">
                Looks like you haven&apos;t added anything yet. Discover pieces made for you.
              </p>
              <button
                onClick={closeCart}
                className="mt-2 font-sans text-[10px] uppercase tracking-widest text-primary border-b border-primary/40 pb-0.5 hover:text-primary/70 transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            /* Cart items */
            <ul className="divide-y divide-white/8 px-6 py-2">
              {items.map((item) => {
                const optLabel = item.selectedOptions
                  ? Object.values(item.selectedOptions).join(" · ")
                  : null;
                return (
                  <li key={`${item.id}-${JSON.stringify(item.selectedOptions)}`} className="flex gap-4 py-5">
                    {/* Thumbnail */}
                    <div className="w-16 h-20 flex-shrink-0 bg-white/5 rounded-sm overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div className="w-full h-full bg-white/5 flex items-center justify-center">
                          <ShoppingBag size={14} className="text-white/20" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm text-white leading-snug mb-0.5 line-clamp-2">
                        {item.name}
                      </p>
                      {optLabel && (
                        <p className="text-[10px] font-sans text-white/35 mb-2">{optLabel}</p>
                      )}
                      <p className="font-sans text-sm font-semibold text-primary mb-3">
                        {formatPrice(item.price * item.qty)}
                      </p>

                      {/* Qty + Remove */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 border border-white/15 rounded-sm">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1, item.selectedOptions)}
                            className="w-7 h-7 flex items-center justify-center text-white/50 hover:text-white transition-colors"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-5 text-center font-sans text-xs text-white tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1, item.selectedOptions)}
                            className="w-7 h-7 flex items-center justify-center text-white/50 hover:text-white transition-colors"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id, item.selectedOptions)}
                          className="text-white/25 hover:text-red-400 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer — only when items exist */}
        {items.length > 0 && (
          <div className="flex-shrink-0 border-t border-white/10 px-6 py-5 space-y-4">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="font-sans text-xs uppercase tracking-widest text-white/40">Subtotal</span>
              <span className="font-sans text-base font-semibold text-white">
                {formatPrice(subtotal)}
              </span>
            </div>
            <p className="font-sans text-[10px] text-white/25 -mt-2">
              Shipping & taxes calculated at checkout
            </p>

            {/* Go to Cart */}
            <Link
              href="/cart"
              onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full py-4 bg-primary text-secondary font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors"
            >
              <ShoppingBag size={14} />
              Go to Cart
            </Link>

            <button
              onClick={closeCart}
              className="w-full text-center font-sans text-[10px] uppercase tracking-widest text-white/30 hover:text-white/60 transition-colors py-1"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
