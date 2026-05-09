"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { SlidersHorizontal, X, ChevronDown, Loader2 } from "lucide-react";
import { fetchProducts, type Product } from "../../../lib/api/products";
import Breadcrumb from "../../../components/store/Breadcrumb";
import { SoldOutBanner } from "../../../components/store/SoldOutBanner";
import { useCurrency } from "../../../lib/CurrencyContext";
// Wishlist removed

/** UI label → API `category.main` (Women/Men match Female/Male inventory). */
const MAIN_CATEGORY_FILTERS = [
  { label: "Female", value: "Women" },
  { label: "Male", value: "Men" },
  { label: "Accessories", value: "Accessories" },
  { label: "Kids", value: "Kids" },
] as const;

function normalizeCategoryParam(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  if (/^female$/i.test(t)) return "Women";
  if (/^male$/i.test(t)) return "Men";
  return t;
}

function displayMainCategoryTitle(apiValue: string): string {
  if (apiValue === "Women") return "Female";
  if (apiValue === "Men") return "Male";
  return apiValue;
}
const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Featured", value: "featured" },
];

function sortProducts(products: Product[], sort: string) {
  const copy = [...products];
  if (sort === "price_asc") return copy.sort((a, b) => a.price - b.price);
  if (sort === "price_desc") return copy.sort((a, b) => b.price - a.price);
  if (sort === "featured") return copy.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  // newest: default API order
  return copy;
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const urlCategoryRaw = searchParams?.get("category") ?? "";
  const urlCategory = normalizeCategoryParam(urlCategoryRaw);
  const urlSub = searchParams?.get("sub") ?? "";
  const urlFeatured = searchParams?.get("featured") ?? "";

  const [activeCategory, setActiveCategory] = useState(urlCategory);
  const [sort, setSort] = useState("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // Sync if URL param changes (e.g. nav link)
  useEffect(() => {
    setActiveCategory(urlCategory);
  }, [urlCategory]);

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products", activeCategory, urlFeatured],
    queryFn: () =>
      fetchProducts({
        status: "active",
        limit: 48,
        ...(activeCategory && { category: activeCategory }),
        ...(urlFeatured && { isFeatured: "true" }),
      }),
  });

  const rawProducts = data?.products ?? [];
  const normalizedSub = normalizeCategoryLabel(urlSub);
  const filteredProducts = normalizedSub
    ? rawProducts.filter((product) => normalizeCategoryLabel(product.category?.sub ?? "") === normalizedSub)
    : rawProducts;
  const products = sortProducts(filteredProducts, sort);

  const pageTitle = urlSub
    ? humanizeCategoryLabel(urlSub)
    : activeCategory
      ? displayMainCategoryTitle(activeCategory)
      : urlFeatured
        ? "Featured Pieces"
        : "All Products";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Categories", href: "/categories" },
          {
            label: urlSub
              ? humanizeCategoryLabel(urlSub)
              : activeCategory
                ? displayMainCategoryTitle(activeCategory)
                : urlFeatured
                  ? "Featured"
                  : "All Products",
          },
        ]}
      />

      {/* Page header */}
      <div className="mb-8">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-1">
          {urlFeatured ? "Handpicked" : "Semilia"}
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl text-secondary">{pageTitle}</h1>
        {!isLoading && (
          <p className="font-sans text-xs text-secondary/40 mt-1">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>
        )}
      </div>

      {/* Filter + Sort bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 pb-6 border-b border-secondary/10">
        {/* Category pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveCategory("")}
            className={`px-4 py-1.5 font-sans text-[10px] uppercase tracking-widest border transition-colors rounded-sm ${
              activeCategory === ""
                ? "bg-secondary text-white border-secondary"
                : "border-secondary/20 text-secondary/60 hover:border-secondary/50 hover:text-secondary"
            }`}
          >
            All
          </button>
          {MAIN_CATEGORY_FILTERS.map(({ label, value }) => (
            <button
              key={value}
              onClick={() => setActiveCategory(value === activeCategory ? "" : value)}
              className={`px-4 py-1.5 font-sans text-[10px] uppercase tracking-widest border transition-colors rounded-sm ${
                activeCategory === value
                  ? "bg-secondary text-white border-secondary"
                  : "border-secondary/20 text-secondary/60 hover:border-secondary/50 hover:text-secondary"
              }`}
            >
              {label}
            </button>
          ))}
          {activeCategory && (
            <button
              onClick={() => setActiveCategory("")}
              className="flex items-center gap-1 text-[10px] font-sans text-secondary/40 hover:text-secondary ml-1 transition-colors"
            >
              <X size={11} /> Clear
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div ref={sortRef} className="relative flex-shrink-0">
          <button
            onClick={() => setSortOpen((v) => !v)}
            className="flex items-center gap-2 px-4 py-1.5 font-sans text-[10px] uppercase tracking-widest border border-secondary/20 text-secondary/60 hover:border-secondary/40 transition-colors rounded-sm"
          >
            <SlidersHorizontal size={11} />
            {SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "Sort"}
            <ChevronDown size={11} className={`transition-transform ${sortOpen ? "rotate-180" : ""}`} />
          </button>
          {sortOpen && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-secondary/10 shadow-lg z-20 rounded-sm overflow-hidden">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => { setSort(opt.value); setSortOpen(false); }}
                  className={`block w-full text-left px-4 py-2.5 font-sans text-xs transition-colors ${
                    sort === opt.value
                      ? "text-secondary bg-secondary/5 font-semibold"
                      : "text-secondary/60 hover:bg-secondary/5 hover:text-secondary"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* States */}
      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
              <div className="h-3.5 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3.5 w-1/3 bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div className="py-24 flex flex-col items-center gap-4 text-center">
          <p className="font-sans text-sm text-secondary/50">Could not load products. Please try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 border border-secondary/20 text-secondary text-[10px] font-sans uppercase tracking-widest hover:bg-secondary hover:text-white transition-colors rounded-sm"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && products.length === 0 && (
        <div className="py-24 flex flex-col items-center gap-4 text-center">
          <p className="font-serif text-2xl text-secondary/30">No pieces found.</p>
          <p className="font-sans text-sm text-secondary/40">
            {activeCategory ? `No ${displayMainCategoryTitle(activeCategory)} pieces yet.` : "Check back soon."}
          </p>
          {activeCategory && (
            <button
              onClick={() => setActiveCategory("")}
              className="mt-2 px-6 py-2.5 bg-secondary text-white text-[10px] font-sans uppercase tracking-widest hover:bg-secondary/90 transition-colors"
            >
              View All
            </button>
          )}
        </div>
      )}

      {!isLoading && !isError && products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { formatPrice } = useCurrency();
  const images = product.images?.map((i) => i.url).filter(Boolean) ?? [];
  if (product.mainImage && images.length === 0) images.push(product.mainImage);
  const hasMultiple = images.length > 1;

  // Wishlist removed
  const [idx, setIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(() => setIdx((i) => (i + 1) % images.length), 3000);
    return () => clearInterval(timer);
  }, [hasMultiple, images.length]);

  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40)
      setIdx((i) => diff > 0 ? (i + 1) % images.length : (i - 1 + images.length) % images.length);
    touchStartX.current = null;
  };

  const isOnSale =
    product.originalPrice != null &&
    product.originalPrice > 0 &&
    product.originalPrice !== product.price;
  const higherPrice = Math.max(product.originalPrice ?? 0, product.price);
  const lowerPrice = Math.min(product.originalPrice ?? 0, product.price);
  const discount = isOnSale ? Math.round(((higherPrice - lowerPrice) / higherPrice) * 100) : 0;

  return (
    <div className="group">
      <div
        className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm mb-3 select-none"
        onTouchStart={hasMultiple ? onTouchStart : undefined}
        onTouchEnd={hasMultiple ? onTouchEnd : undefined}
      >
        {images.length > 0 ? (
          images.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`${product.name} ${i + 1}`}
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
              style={{ opacity: i === idx ? 1 : 0, transform: i === idx ? "scale(1.03)" : "scale(1)" }}
            />
          ))
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-border flex items-center justify-center">
            <span className="text-xs font-sans text-muted-foreground">No image</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 items-start">
          {isOnSale && discount > 0 && (
            <span className="px-2 py-0.5 bg-primary text-secondary text-[9px] font-bold font-sans uppercase tracking-wider">
              -{discount}%
            </span>
          )}
          {product.isFeatured && !isOnSale && !product.soldOut && (
            <span className="inline-block px-3 py-1.5 sm:px-3.5 sm:py-2 bg-secondary text-white text-[11px] sm:text-sm font-bold font-sans uppercase tracking-widest shadow-sm">
              Featured
            </span>
          )}
          {product.soldOut && (
            <SoldOutBanner preorder={product.preorderAvailable} />
          )}
        </div>

        {/* Wishlist removed */}

        {/* Image dots */}
        {hasMultiple && (
          <div className="absolute bottom-10 inset-x-0 flex justify-center gap-1.5 z-10">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.preventDefault(); setIdx(i); }}
                className="w-2 h-2 rounded-full transition-all duration-200"
                style={{ background: i === idx ? "#C8B560" : "rgba(255,255,255,0.55)" }}
              />
            ))}
          </div>
        )}

        {/* View item CTA */}
        <Link
          href={`/products/${product._id}`}
          className="absolute inset-x-0 bottom-0 py-3 bg-secondary/95 text-white text-[10px] font-sans font-semibold uppercase tracking-widest text-center hover:bg-secondary transition-colors z-10"
        >
          View Item
        </Link>
      </div>

      {/* Info */}
      <Link href={`/products/${product._id}`} className="block">
        <p className="text-[10px] font-sans text-muted-foreground uppercase tracking-widest mb-1">
          {product.category?.main}
        </p>
        <p className="font-sans text-sm font-medium text-secondary leading-snug mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
          {product.name}
        </p>
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="font-sans text-sm font-semibold text-secondary">
              {formatPrice(product.price)}
            </span>
            {isOnSale && (
              <span className="font-sans text-xs text-muted-foreground line-through">
                {formatPrice(product.originalPrice!)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="h-8 w-48 bg-muted animate-pulse rounded mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
              <div className="h-3.5 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3.5 w-1/3 bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}

function normalizeCategoryLabel(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function humanizeCategoryLabel(value: string): string {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
