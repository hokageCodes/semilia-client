"use client";

import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from "react";

export interface CartItem {
  id: string;        // product _id
  name: string;
  price: number;
  image?: string;
  category?: string;
  selectedOptions?: Record<string, string>;
  qty: number;
  /** Mirrors product.preorderAvailable when added — for bag UI */
  isPreorder?: boolean;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  removeItem: (id: string, selectedOptions?: Record<string, string>) => void;
  updateQty: (id: string, qty: number, selectedOptions?: Record<string, string>) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "semilia_cart";

function itemKey(id: string, opts?: Record<string, string>) {
  return opts && Object.keys(opts).length ? `${id}::${JSON.stringify(opts)}` : id;
}

function readStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function writeStorage(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  // Track whether we've hydrated from localStorage.
  // Until true, the persist effect must NOT run — it would overwrite stored data with [].
  const hydrated = useRef(false);

  // Hydrate once on mount
  useEffect(() => {
    const stored = readStorage();
    if (stored.length) setItems(stored);
    hydrated.current = true;
  }, []);

  // Persist whenever items change — but only after hydration is complete
  useEffect(() => {
    if (!hydrated.current) return;
    writeStorage(items);
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "qty"> & { qty?: number }) => {
    const qty = incoming.qty ?? 1;
    const key = itemKey(incoming.id, incoming.selectedOptions);
    setItems((prev) => {
      const next = prev.find((i) => itemKey(i.id, i.selectedOptions) === key)
        ? prev.map((i) =>
            itemKey(i.id, i.selectedOptions) === key ? { ...i, qty: i.qty + qty } : i
          )
        : [...prev, { ...incoming, qty }];
      writeStorage(next);
      return next;
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((id: string, selectedOptions?: Record<string, string>) => {
    const key = itemKey(id, selectedOptions);
    setItems((prev) => {
      const next = prev.filter((i) => itemKey(i.id, i.selectedOptions) !== key);
      writeStorage(next);
      return next;
    });
  }, []);

  const updateQty = useCallback((id: string, qty: number, selectedOptions?: Record<string, string>) => {
    const key = itemKey(id, selectedOptions);
    setItems((prev) => {
      const next = qty <= 0
        ? prev.filter((i) => itemKey(i.id, i.selectedOptions) !== key)
        : prev.map((i) => (itemKey(i.id, i.selectedOptions) === key ? { ...i, qty } : i));
      writeStorage(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    writeStorage([]);
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, isOpen, openCart, closeCart, addItem, removeItem, updateQty, clearCart, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
