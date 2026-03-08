"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

export interface CartItem {
  id: string;        // product _id
  name: string;
  price: number;
  image?: string;
  category?: string;
  selectedOptions?: Record<string, string>;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "qty"> & { qty?: number }) => void;
  removeItem: (id: string, selectedOptions?: Record<string, string>) => void;
  updateQty: (id: string, qty: number, selectedOptions?: Record<string, string>) => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "semilia_cart";

function itemKey(id: string, opts?: Record<string, string>) {
  return opts && Object.keys(opts).length ? `${id}::${JSON.stringify(opts)}` : id;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch {}
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "qty"> & { qty?: number }) => {
    const qty = incoming.qty ?? 1;
    const key = itemKey(incoming.id, incoming.selectedOptions);
    setItems((prev) => {
      const exists = prev.find((i) => itemKey(i.id, i.selectedOptions) === key);
      if (exists) {
        return prev.map((i) =>
          itemKey(i.id, i.selectedOptions) === key ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { ...incoming, qty }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((id: string, selectedOptions?: Record<string, string>) => {
    const key = itemKey(id, selectedOptions);
    setItems((prev) => prev.filter((i) => itemKey(i.id, i.selectedOptions) !== key));
  }, []);

  const updateQty = useCallback((id: string, qty: number, selectedOptions?: Record<string, string>) => {
    const key = itemKey(id, selectedOptions);
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => itemKey(i.id, i.selectedOptions) !== key));
    } else {
      setItems((prev) =>
        prev.map((i) => (itemKey(i.id, i.selectedOptions) === key ? { ...i, qty } : i))
      );
    }
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider value={{ items, isOpen, openCart, closeCart, addItem, removeItem, updateQty, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
