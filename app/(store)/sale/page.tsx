"use client";

import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { fetchProducts, type Product } from "../../../lib/api/products";
import Breadcrumb from "../../../components/store/Breadcrumb";

function SaleContent() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["sale-products"],
    queryFn: () => fetchProducts({ status: "active", limit: 48 }),
  });

  // Filter client-side for items where originalPrice > price (on sale)
  const allProducts = data?.products ?? [];
  const saleProducts = allProducts.filter(
    (p) => p.originalPrice != null && p.originalPrice > 0 && p.originalPrice > p.price
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Sale" }]} />
      <div className="mb-8">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-1">
          Limited Time
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl text-secondary">Sale</h1>
        {!isLoading && (
          <p className="font-sans text-xs text-secondary/40 mt-1">
            {saleProducts.length} {saleProducts.length === 1 ? "piece" : "pieces"} on sale
          </p>
        )}
      </div>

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
        <div className="py-24 text-center">
          <p className="font-sans text-sm text-secondary/50">Could not load sale items. Please try again.</p>
        </div>
      )}

      {!isLoading && !isError && saleProducts.length === 0 && (
        <div className="py-24 flex flex-col items-center gap-4 text-center">
          <p className="font-serif text-2xl text-secondary/30">No sale items right now.</p>
          <p className="font-sans text-sm text-secondary/40">Check back soon — new markdowns drop regularly.</p>
          <Link
            href="/products"
            className="mt-2 px-6 py-2.5 bg-secondary text-white text-[10px] font-sans uppercase tracking-widest hover:bg-secondary/90 transition-colors"
          >
            Browse All Pieces
          </Link>
        </div>
      )}

      {!isLoading && !isError && saleProducts.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {saleProducts.map((product) => (
            <SaleProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

function SaleProductCard({ product }: { product: Product }) {
  const images = product.images?.map((i) => i.url).filter(Boolean) ?? [];
  if (product.mainImage && images.length === 0) images.push(product.mainImage);
  const hasMultiple = images.length > 1;
  const [idx, setIdx] = useState(0);
  const [liked, setLiked] = useState(false);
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

  const discount = Math.round(
    ((product.originalPrice! - product.price) / product.originalPrice!) * 100
  );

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

        {/* Sale badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className="px-2 py-0.5 bg-red-500 text-white text-[9px] font-bold font-sans uppercase tracking-wider">
            -{discount}%
          </span>
        </div>

        <button
          onClick={(e) => { e.preventDefault(); setLiked((l) => !l); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white flex items-center justify-center shadow-sm z-10 transition-colors"
          aria-label="Add to wishlist"
        >
          <Heart size={14} className={liked ? "text-primary fill-primary" : "text-secondary"} />
        </button>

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

        <Link
          href={`/products/${product._id}`}
          className="absolute inset-x-0 bottom-0 py-3 bg-secondary/95 text-white text-[10px] font-sans font-semibold uppercase tracking-widest text-center hover:bg-secondary transition-colors z-10"
        >
          View Item
        </Link>
      </div>

      <Link href={`/products/${product._id}`} className="block">
        <p className="text-[10px] font-sans text-muted-foreground uppercase tracking-widest mb-1">
          {product.category?.main}
        </p>
        <p className="font-sans text-sm font-medium text-secondary leading-snug mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
          {product.name}
        </p>
        <div className="flex items-center gap-2">
          <span className="font-sans text-sm font-semibold text-red-600">
            ₦{product.price.toLocaleString()}
          </span>
          <span className="font-sans text-xs text-muted-foreground line-through">
            ₦{product.originalPrice!.toLocaleString()}
          </span>
        </div>
      </Link>
    </div>
  );
}

export default function SalePage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="h-8 w-24 bg-muted animate-pulse rounded mb-8" />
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
      <SaleContent />
    </Suspense>
  );
}
