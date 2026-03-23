"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR" | "CAD";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  label: string;
}

export const CURRENCIES: Currency[] = [
  { code: "NGN", symbol: "₦", label: "Naira" },
  { code: "USD", symbol: "$", label: "USD" },
  { code: "GBP", symbol: "£", label: "GBP" },
  { code: "EUR", symbol: "€", label: "EUR" },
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
  const [rates, setRates] = useState<Partial<Record<CurrencyCode, number>>>({ NGN: 1 });

  useEffect(() => {
    fetch("https://open.er-api.com/v6/latest/NGN")
      .then((r) => r.json())
      .then((data) => {
        if (data?.rates) {
          setRates({
            NGN: 1,
            USD: data.rates.USD,
            GBP: data.rates.GBP,
            EUR: data.rates.EUR,
            CAD: data.rates.CAD,
          });
        }
      })
      .catch(() => {}); // silent — stays in NGN if fetch fails
  }, []);

  const setCurrency = (code: CurrencyCode) => setCurrencyState(code);

  const formatPrice = useCallback(
    (amountNGN: number): string => {
      const cur = CURRENCIES.find((c) => c.code === currency)!;
      const rate = rates[currency] ?? 1;
      const converted = amountNGN * rate;
      if (currency === "NGN") {
        return `${cur.symbol}${Math.round(converted).toLocaleString()}`;
      }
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
