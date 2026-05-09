"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, TrendingUp } from "lucide-react";
import Image from "next/image";
import { fetchProducts, type Product } from "../../lib/api/products";
import { useCurrency } from "../../lib/CurrencyContext";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

interface SearchDropdownProps {
  onClose?: () => void;
  autoFocus?: boolean;
  /** "sm" = inline navbar bar (h-10), "lg" = overlay menu bar (h-14) */
  size?: "sm" | "lg";
  /** Show a separate Search button to the right of the input (for overlay layout) */
  showButton?: boolean;
  /** Open the suggestions panel upward instead of downward */
  dropUp?: boolean;
}

export default function SearchDropdown({
  onClose,
  autoFocus,
  size = "sm",
  showButton = false,
  dropUp = false,
}: SearchDropdownProps) {
  const router = useRouter();
  const { formatPrice } = useCurrency();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [defaults, setDefaults] = useState<Product[]>([]);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  // Load featured products as default suggestions on mount
  useEffect(() => {
    fetchProducts({ isFeatured: "true", limit: 5, status: "active" })
      .then((res) => setDefaults(res.products))
      .catch(() => {});
  }, []);

  // Debounced search
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchProducts({ search: debouncedQuery.trim(), limit: 6, status: "active" })
      .then((res) => setResults(res.products))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  // Loading indicator fires immediately when query changes (before debounce)
  useEffect(() => {
    if (query.trim()) setLoading(true);
    else setLoading(false);
  }, [query]);

  const isTyping = query.trim().length > 0;
  const items = isTyping ? results : defaults;
  const showDropdown = focused && (items.length > 0 || loading);

  const navigate = (url: string) => {
    router.push(url);
    onClose?.();
    setFocused(false);
  };

  const handleSubmit = () => {
    if (!query.trim()) return;
    navigate(`/collections?search=${encodeURIComponent(query.trim())}`);
  };

  const handleSelect = (product: Product) => {
    navigate(`/products/${product._id}`);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const inputHeight = size === "lg" ? "h-14" : "h-10";
  const inputText = size === "lg" ? "text-sm" : "text-sm";
  const inputBg = size === "lg"
    ? "bg-white/8 border border-white/15 focus:border-primary/60 focus:bg-white/12"
    : "bg-white/10 border border-white/15 focus:ring-2 focus:ring-primary/40 focus:border-primary";
  const inputRounded = showButton ? "rounded-l-sm" : "rounded-md";

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Input row */}
      <div className="flex items-center w-full">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 pointer-events-none"
          />
          <input
            autoFocus={autoFocus}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
              if (e.key === "Escape") {
                setFocused(false);
                onClose?.();
              }
            }}
            placeholder="Search products, styles, categories..."
            className={`w-full ${inputHeight} pl-10 ${showButton ? "pr-4 border-r-0" : "pr-10"} ${inputBg} ${inputRounded} text-white ${inputText} font-sans placeholder:text-white/30 focus:outline-none transition`}
          />
          {loading && (
            <Loader2
              size={13}
              className={`absolute ${showButton ? "right-3" : "right-3"} top-1/2 -translate-y-1/2 text-white/40 animate-spin`}
            />
          )}
        </div>

        {showButton && (
          <button
            onClick={handleSubmit}
            className={`${inputHeight} px-8 bg-primary text-secondary text-xs font-semibold font-sans uppercase tracking-widest hover:bg-primary/90 transition-colors rounded-r-sm flex-shrink-0`}
          >
            Search
          </button>
        )}
      </div>

      {/* Suggestions dropdown */}
      {showDropdown && (
        <div className={`absolute ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"} left-0 right-0 bg-[#1a1a1a] border border-white/10 rounded-md shadow-2xl z-[200] overflow-hidden`}>
          {/* Header label */}
          <div className="px-3 py-2 border-b border-white/8 flex items-center gap-1.5">
            <TrendingUp size={11} className="text-primary/70" />
            <span className="text-[10px] uppercase tracking-widest text-white/30 font-sans">
              {isTyping ? "Results" : "Featured"}
            </span>
          </div>

          {/* Items */}
          {items.length > 0 ? (
            <ul>
              {items.map((product) => (
                <li key={product._id}>
                  <button
                    onMouseDown={() => handleSelect(product)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 transition-colors text-left group"
                  >
                    {product.mainImage ? (
                      <div className="w-9 h-9 flex-shrink-0 rounded overflow-hidden bg-white/5">
                        <Image
                          src={product.mainImage}
                          alt={product.name}
                          width={36}
                          height={36}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 flex-shrink-0 rounded bg-white/5 flex items-center justify-center">
                        <Search size={13} className="text-white/20" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-white text-sm font-sans truncate group-hover:text-primary transition-colors">
                        {product.name}
                        {product.soldOut && (
                          <span className="ml-2 text-red-400 font-semibold text-[10px] uppercase tracking-wide">
                            Sold out
                          </span>
                        )}
                      </p>
                      <p className="text-white/40 text-xs font-sans">
                        {product.category?.main}
                        {product.price != null && ` · ${formatPrice(product.price)}`}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            !loading && isTyping && (
              <p className="px-3 py-4 text-xs text-white/30 font-sans">
                No products found for &ldquo;{query}&rdquo;
              </p>
            )
          )}

          {/* See all results footer */}
          {isTyping && (
            <button
              onMouseDown={handleSubmit}
              className="w-full px-3 py-2.5 text-left text-xs text-primary/70 hover:text-primary font-sans border-t border-white/8 hover:bg-white/5 transition-colors"
            >
              See all results for &ldquo;{query}&rdquo; →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
