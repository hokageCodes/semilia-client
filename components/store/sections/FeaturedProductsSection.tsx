"use client";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchProducts, type Product } from "../../../lib/api/products";
import { useCurrency } from "../../../lib/CurrencyContext";
import { SoldOutBanner } from "../SoldOutBanner";

export default function FeaturedProductsSection() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["featured-products"],
    queryFn: () => fetchProducts({ isFeatured: "true", status: "active", limit: 8 }),
  });

  const products = data?.products ?? [];

  if (isLoading) {
    return (
      <section className="py-16 px-4 lg:px-10 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 w-52 bg-muted animate-pulse rounded mb-8" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
                <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                <div className="h-4 w-1/3 bg-muted animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError || products.length === 0) return null;

  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col items-center lg:flex-row lg:items-end lg:justify-between">
            <div className="text-center lg:text-left">
              <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
                Handpicked for you
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight">
                Featured Pieces
              </h2>
            </div>
            <Link
              href="/products?featured=true"
              className="hidden lg:flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="flex justify-center mt-8 lg:hidden">
          <Link
            href="/products?featured=true"
            className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
          >
            View All <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { formatPrice } = useCurrency();
  const images = product.images?.map((i) => i.url).filter(Boolean) ?? [];
  if (product.mainImage && images.length === 0) images.push(product.mainImage);
  const hasMultiple = images.length > 1;

  const [idx, setIdx] = useState(0);
  // Wishlist removed
  const touchStartX = useRef<number | null>(null);

  // Autoplay when multiple images
  useEffect(() => {
    if (!hasMultiple) return;
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [hasMultiple, images.length]);

  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) setIdx((i) => diff > 0 ? (i + 1) % images.length : (i - 1 + images.length) % images.length);
    touchStartX.current = null;
  };

  const originalPrice = product.originalPrice ?? 0;
  const currentPrice = product.price;
  const isOnSale = originalPrice > 0 && originalPrice !== currentPrice;
  const higherPrice = Math.max(originalPrice, currentPrice);
  const lowerPrice = Math.min(originalPrice, currentPrice);
  const discount = isOnSale ? Math.round(((higherPrice - lowerPrice) / higherPrice) * 100) : 0;

  return (
    <div className="group">
      {/* Image container */}
      <div
        className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm mb-3 select-none"
        onTouchStart={hasMultiple ? onTouchStart : undefined}
        onTouchEnd={hasMultiple ? onTouchEnd : undefined}
      >
        {images.length > 0 ? (
          <>
            {images.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${product.name} ${i + 1}`}
                className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
                style={{ opacity: i === idx ? 1 : 0, transform: i === idx ? "scale(1.03)" : "scale(1)" }}
              />
            ))}
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-border flex items-center justify-center">
            <span className="text-xs font-sans text-muted-foreground">No image</span>
          </div>
        )}

        {product.soldOut && (
          <div className="absolute top-3 left-3 z-10">
            <SoldOutBanner preorder={product.preorderAvailable} />
          </div>
        )}
        {!product.soldOut && product.isFeatured && (
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-block px-3 py-1.5 sm:px-3.5 sm:py-2 bg-secondary text-white text-[11px] sm:text-sm font-bold font-sans uppercase tracking-widest shadow-sm">
              Featured
            </span>
          </div>
        )}

        {/* Wishlist removed */}

        {/* Bottom: dots + Add to Cart — always visible */}
        <div className="absolute inset-x-0 bottom-0 z-10">
          {hasMultiple && (
            <div className="flex justify-center gap-1.5 pb-2 pt-1">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.preventDefault(); setIdx(i); }}
                  className="w-2.5 h-2.5 rounded-full transition-all duration-200"
                  style={{ background: i === idx ? "#C8B560" : "rgba(255,255,255,0.55)" }}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          )}
          <Link
            href={`/products/${product._id}`}
            className="block w-full py-3 bg-secondary/95 text-white text-[10px] font-sans font-semibold uppercase tracking-widest text-center hover:bg-secondary transition-colors"
          >
            View Item
          </Link>
        </div>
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
            {isOnSale && discount > 0 && (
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
