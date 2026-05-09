"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShoppingBag, Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { fetchProductById } from "../../../../lib/api/products";
import { useCart } from "../../../../lib/CartContext";
import { useCurrency } from "../../../../lib/CurrencyContext";
// Wishlist removed

export default function ProductDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProductById(id),
    enabled: !!id,
  });

  const cart = useCart();
  const { formatPrice } = useCurrency();
  const [activeImg, setActiveImg] = useState(0);
  // Wishlist removed
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);

  function handleAddToBag() {
    if (!product) return;
    const soldOut = !!product.soldOut;
    const preorder = !!product.preorderAvailable;
    const canPurchase = product.status === "active" && (!soldOut || preorder);
    if (!canPurchase) {
      toast.error("This item is not available to purchase right now.");
      return;
    }
    if (product.variants && product.variants.length > 0) {
      const missing = product.variants.find((v) => !selectedOptions[v.name]);
      if (missing) {
        toast.error(`Please select a ${missing.name}`);
        return;
      }
    }
    cart.addItem({
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.images && product.images.length > 0 ? product.images[0].url : product.mainImage,
      category: product.category?.main,
      selectedOptions: Object.keys(selectedOptions).length > 0 ? selectedOptions : undefined,
      qty,
      isPreorder: preorder,
    });
    toast.success(preorder ? "Added to bag (pre-order)" : "Added to bag!");
  }

  if (isLoading) {
    return (
      <div className="px-4 lg:px-10 py-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="space-y-3">
            <div className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
            <div className="flex gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-16 h-20 bg-muted animate-pulse rounded-sm" />
              ))}
            </div>
          </div>
          <div className="space-y-4 pt-2">
            <div className="h-3 w-24 bg-muted animate-pulse rounded" />
            <div className="h-8 w-3/4 bg-muted animate-pulse rounded" />
            <div className="h-5 w-20 bg-muted animate-pulse rounded" />
            <div className="h-px bg-muted my-4" />
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-3 bg-muted animate-pulse rounded w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="px-4 py-20 text-center">
        <p className="font-sans text-sm text-secondary/40">Product not found.</p>
        <button
          onClick={() => router.back()}
          className="mt-4 inline-block font-sans text-[11px] uppercase tracking-widest text-primary border-b border-primary/40 pb-0.5"
        >
          Go Back
        </button>
      </div>
    );
  }

  const images: string[] = [
    ...(product.mainImage ? [product.mainImage] : []),
    ...(product.images?.map((i) => i.url).filter((u) => u !== product.mainImage) ?? []),
  ];

  const originalPrice = product.originalPrice ?? 0;
  const currentPrice = product.price;
  const isOnSale = originalPrice > 0 && originalPrice !== currentPrice;
  const higherPrice = Math.max(originalPrice, currentPrice);
  const lowerPrice = Math.min(originalPrice, currentPrice);
  const discount = isOnSale ? Math.round(((higherPrice - lowerPrice) / higherPrice) * 100) : 0;

  const soldOut = !!product.soldOut;
  const preorder = !!product.preorderAvailable;
  const canPurchase = product.status === "active" && (!soldOut || preorder);

  const prevImg = () => setActiveImg((i) => (i - 1 + images.length) % images.length);
  const nextImg = () => setActiveImg((i) => (i + 1) % images.length);

  return (
    <div className="px-4 lg:px-10 py-10 max-w-7xl mx-auto">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8">
        <Link href="/" className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 hover:text-primary transition-colors">Home</Link>
        <span className="text-secondary/20 text-[10px]">/</span>
        <Link href="/categories" className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 hover:text-primary transition-colors">Categories</Link>
        <span className="text-secondary/20 text-[10px]">/</span>
        <span className="text-[10px] font-sans uppercase tracking-widest text-secondary truncate max-w-[160px]">
          {product.name}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

        {/* Image gallery */}
        <div className="space-y-3">
          {/* Main image */}
          <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm group">
            {images.length > 0 ? (
              <img
                src={images[activeImg]}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-muted to-border" />
            )}

            {/* Sale badge */}
            {isOnSale && discount > 0 && (
              <span className="absolute top-4 left-4 text-[9px] font-sans font-bold uppercase tracking-widest bg-primary text-secondary px-2 py-1 z-10">
                -{discount}%
              </span>
            )}
            {soldOut && (
              <p className="absolute bottom-3 left-3 right-3 z-10 text-center font-sans text-[10px] font-semibold uppercase tracking-widest text-red-600 drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                Sold out
                {preorder ? " · Pre-order available" : ""}
              </p>
            )}
            {!soldOut && preorder && (
              <p className="absolute bottom-3 left-3 right-3 z-10 text-center font-sans text-[10px] font-semibold uppercase tracking-widest text-red-600 drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                Pre-order
              </p>
            )}


            {/* Wishlist removed */}
            {/* Prev / Next arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImg}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white flex items-center justify-center shadow-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft size={16} className="text-secondary" />
                </button>
                <button
                  onClick={nextImg}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 hover:bg-white flex items-center justify-center shadow-sm z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight size={16} className="text-secondary" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-20 overflow-hidden rounded-sm border-2 transition-colors ${
                    activeImg === i ? "border-secondary" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover object-center" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col pt-1">

          {/* Category tag */}
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.3em] text-primary mb-2">
            {product.category?.sub ?? product.category?.main}
          </p>

          {/* Name */}
          <h1 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight mb-3">
            {product.name}
          </h1>

          {/* Brand */}
          {product.brand && (
            <p className="text-xs font-sans text-secondary/40 uppercase tracking-widest mb-3">
              by {product.brand}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-5">
            <span className="font-sans text-2xl font-semibold text-secondary">
              {formatPrice(currentPrice * qty)}
            </span>
            {qty > 1 && (
              <span className="font-sans text-sm text-muted-foreground">
                {formatPrice(currentPrice)} each
              </span>
            )}
            {isOnSale && qty === 1 && (
              <span className="font-sans text-base text-secondary/40 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
            {isOnSale && discount > 0 && (
              <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded">
                Save {discount}%
              </span>
            )}
          </div>

          <div className="h-px bg-secondary/10 mb-5" />

          {(soldOut || preorder) && (
            <div className="mb-5 space-y-2">
              {soldOut && preorder && (
                <p className="font-sans text-sm leading-relaxed text-red-600">
                  This piece is currently sold out, but you can pre-order. You&apos;ll be charged at checkout; we&apos;ll ship when your order is ready.
                </p>
              )}
              {soldOut && !preorder && (
                <p className="font-sans text-sm leading-relaxed text-red-600">
                  This piece is sold out and pre-orders are closed. Check back later or explore similar styles.
                </p>
              )}
              {!soldOut && preorder && (
                <p className="font-sans text-sm leading-relaxed text-red-600">
                  This item is available on pre-order. Fulfillment times may be longer than usual — we&apos;ll keep you updated after you order.
                </p>
              )}
            </div>
          )}

          {/* Description */}
          {product.description && (
            <p className="font-sans text-sm text-secondary/60 leading-relaxed mb-6">
              {product.description}
            </p>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4 mb-6">
              {product.variants.map((variant) => (
                <div key={variant.name}>
                  <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/60 mb-2">
                    {variant.name}
                    {selectedOptions[variant.name] && (
                      <span className="ml-2 text-secondary normal-case tracking-normal font-normal">
                        — {selectedOptions[variant.name]}
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const isSelected = selectedOptions[variant.name] === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() =>
                            setSelectedOptions((prev) => ({ ...prev, [variant.name]: opt.value }))
                          }
                          className={`px-3 py-1.5 text-[11px] font-sans font-medium uppercase tracking-widest border transition-colors ${
                            isSelected
                              ? "border-secondary bg-secondary text-white"
                              : "border-secondary/20 text-secondary/70 hover:border-secondary hover:text-secondary"
                          }`}
                        >
                          {opt.value}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Qty stepper */}
          <div className="flex items-center gap-4 mb-4">
            <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50">Quantity</p>
            <div className="flex items-center gap-1 border border-secondary/20 rounded-sm">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center text-secondary/50 hover:text-secondary transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus size={13} />
              </button>
              <span className="w-8 text-center font-sans text-sm text-secondary tabular-nums select-none">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="w-9 h-9 flex items-center justify-center text-secondary/50 hover:text-secondary transition-colors"
                aria-label="Increase quantity"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>

          {/* Add to cart / pre-order */}
          <button
            type="button"
            onClick={handleAddToBag}
            disabled={!canPurchase}
            className={`flex items-center justify-center gap-2 w-full py-4 font-sans text-[11px] font-semibold uppercase tracking-widest transition-colors mb-3 ${
              canPurchase
                ? "bg-secondary text-white hover:bg-secondary/90"
                : "bg-secondary/35 text-white/80 cursor-not-allowed"
            }`}
          >
            <ShoppingBag size={15} />
            {!canPurchase ? "Unavailable" : preorder ? "Pre-order" : "Add to Bag"}
          </button>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-secondary/10">
              {product.tags.map((tag) => (
                <span key={tag} className="text-[9px] font-sans uppercase tracking-widest text-secondary/40 border border-secondary/10 px-2 py-1">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
