"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { fetchFxRates } from "./api/fxRates";

export type CurrencyCode = "NGN" | "USD" | "GBP" | "CAD";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export const CURRENCIES: Currency[] = [
  { code: "NGN", symbol: "₦", label: "Naira" },
  { code: "USD", symbol: "$", label: "USD" },
  { code: "GBP", symbol: "£", label: "GBP" },
  { code: "CAD", symbol: "CA$", label: "CAD" },
];

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountNGN: number) => string;
  currencies: Currency[];
}

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("NGN");
  // Stored as "how many NGN equals 1 unit of target currency"
  const [rates, setRates] = useState<Record<Exclude<CurrencyCode, "NGN">, number>>({
    USD: 1360.05,
    CAD: 993.71,
    GBP: 1856.43,
  });

  useEffect(() => {
    fetchFxRates()
      .then((data) => {
        if (data?.rates) setRates(data.rates);
      })
      .catch(() => {}); // silent — stays in NGN if fetch fails
  }, []);

  const setCurrency = (code: CurrencyCode) => setCurrencyState(code);

  const formatPrice = useCallback(
    (amountNGN: number): string => {
      const cur = CURRENCIES.find((c) => c.code === currency)!;
      if (currency === "NGN") {
        return `${cur.symbol}${Math.round(amountNGN).toLocaleString()}`;
      }
      const ngnPerUnit = rates[currency];
      const converted = amountNGN / ngnPerUnit;
      return `${cur.symbol}${converted.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    },
    [currency, rates]
  );

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, currencies: CURRENCIES }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
