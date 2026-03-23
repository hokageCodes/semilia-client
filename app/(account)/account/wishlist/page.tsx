"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, Loader2, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { fetchWishlist, removeFromWishlist } from "../../../../lib/api/wishlist";
import type { Product } from "../../../../lib/api/products";

export default function WishlistPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useStoreAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isLoggedIn) router.replace("/user-login?redirect=/account/wishlist");
  }, [authLoading, isLoggedIn, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: fetchWishlist,
    enabled: isLoggedIn,
  });

  const { mutate: remove, isPending: removing } = useMutation({
    mutationFn: removeFromWishlist,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const products: Product[] = (data?.products ?? []) as Product[];

  if (authLoading || !isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-muted-foreground hover:text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-0.5">My Account</p>
          <h1 className="font-serif text-2xl lg:text-3xl text-secondary">
            Saved Items
            {!isLoading && products.length > 0 && (
              <span className="font-sans text-sm text-secondary/30 ml-3">{products.length} {products.length === 1 ? "piece" : "pieces"}</span>
            )}
          </h1>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <Loader2 size={24} className="animate-spin text-primary" />
        </div>
      )}

      {/* Empty */}
      {!isLoading && products.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Heart size={26} className="text-secondary/20" />
          </div>
          <div>
            <p className="font-serif text-xl text-secondary/30 mb-1">Nothing saved yet</p>
            <p className="font-sans text-sm text-secondary/30">Tap the heart on any product to save it here.</p>
          </div>
          <Link href="/products"
            className="mt-2 px-7 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-sm">
            Browse Products
          </Link>
        </div>
      )}

      {/* Grid */}
      {!isLoading && products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8">
          {products.map((product) => {
            const image = product.images?.[0]?.url ?? product.mainImage ?? null;
            const isOnSale = product.originalPrice != null && product.originalPrice > 0 && product.originalPrice !== product.price;

            return (
              <div key={product._id} className="group relative">
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm mb-3">
                  {image ? (
                    <img src={image} alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-muted to-border" />
                  )}

                  {/* Remove button */}
                  <button
                    onClick={() => remove(product._id)}
                    disabled={removing}
                    className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/90 hover:bg-white flex items-center justify-center shadow-sm z-10 transition-colors disabled:opacity-40"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 size={13} className="text-secondary" />
                  </button>

                  {/* View item */}
                  <Link href={`/products/${product._id}`}
                    className="absolute inset-x-0 bottom-0 py-2.5 bg-secondary/95 text-white text-[10px] font-sans font-semibold uppercase tracking-widest text-center hover:bg-secondary transition-colors z-10">
                    View Item
                  </Link>
                </div>

                {/* Info */}
                <Link href={`/products/${product._id}`} className="block">
                  <p className="text-[10px] font-sans text-muted-foreground uppercase tracking-widest mb-0.5">
                    {product.category?.main}
                  </p>
                  <p className="font-sans text-sm font-medium text-secondary leading-snug mb-1 line-clamp-2 group-hover:text-primary transition-colors">
                    {product.name}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="font-sans text-sm font-semibold text-secondary">
                      ₦{product.price.toLocaleString()}
                    </span>
                    {isOnSale && (
                      <span className="font-sans text-xs text-muted-foreground line-through">
                        ₦{product.originalPrice!.toLocaleString()}
                      </span>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
