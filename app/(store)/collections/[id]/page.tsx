"use client";
import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Heart } from "lucide-react";
import { fetchCollectionById } from "../../../../lib/api/collections";
import { fetchProducts, type Product } from "../../../../lib/api/products";

const MAIN_CATS = ["Women", "Men", "Kids", "Accessories"] as const;
type MainCat = typeof MAIN_CATS[number];

function collectionToCategory(name: string): MainCat | null {
  return MAIN_CATS.find((c) => c.toLowerCase() === name.toLowerCase()) ?? null;
}

export default function CollectionDetailPage() {
  const { id } = useParams() as { id: string };
  const [activeMain, setActiveMain] = useState<string>("All");
  const [activeSub, setActiveSub] = useState<string>("All Styles");

  // Fetch this specific collection directly — no timing/find bug
  const { data: collection, isLoading: collectionLoading } = useQuery({
    queryKey: ["collection", id],
    queryFn: () => fetchCollectionById(id),
    enabled: !!id,
  });

  const lockedCat = collection ? collectionToCategory(collection.name) : null;
  const isCrossCategory = !lockedCat;

  const categoryParam = lockedCat ?? (activeMain !== "All" ? activeMain : undefined);

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["collection-detail-products", id, categoryParam],
    queryFn: () => fetchProducts({ category: categoryParam, status: "active", limit: 60 }),
    enabled: !collectionLoading, // wait until we know the collection
  });

  const isLoading = collectionLoading || productsLoading;

  const allProducts = productsData?.products ?? [];

  // Derive unique sub-categories from loaded products
  const subCats = useMemo(() => {
    const subs = allProducts.map((p) => p.category?.sub).filter(Boolean) as string[];
    return ["All Styles", ...Array.from(new Set(subs))];
  }, [allProducts]);

  // Apply sub-category filter
  const displayed = useMemo(() => {
    if (activeSub === "All Styles") return allProducts;
    return allProducts.filter((p) => p.category?.sub === activeSub);
  }, [allProducts, activeSub]);

  const handleMainTab = (cat: string) => {
    setActiveMain(cat);
    setActiveSub("All Styles");
  };

  return (
    <div className="px-4 lg:px-10 py-10 max-w-7xl mx-auto">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8">
        <Link href="/" className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 hover:text-primary transition-colors">Home</Link>
        <span className="text-secondary/20 text-[10px]">/</span>
        <Link href="/collections" className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 hover:text-primary transition-colors">Categories</Link>
        <span className="text-secondary/20 text-[10px]">/</span>
        <span className="text-[10px] font-sans uppercase tracking-widest text-secondary">
          {collection?.name ?? "..."}
        </span>
      </div>

      {/* Collection header */}
      <div className="mb-8">
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-3">
          {collection?.name ?? "Collection"}
        </h1>
        {collection?.description && (
          <p className="font-sans text-sm text-secondary/55 leading-relaxed max-w-xl">
            {collection.description}
          </p>
        )}
      </div>

      {/* Main category tabs — only for cross-category collections */}
      {isCrossCategory && (
        <div className="flex items-center gap-6 border-b border-secondary/10 mb-6">
          {["All", ...MAIN_CATS].map((cat) => (
            <button
              key={cat}
              onClick={() => handleMainTab(cat)}
              className={`pb-3 text-[11px] font-sans font-semibold uppercase tracking-widest transition-colors border-b-2 -mb-px ${
                activeMain === cat
                  ? "text-secondary border-secondary"
                  : "text-secondary/40 border-transparent hover:text-secondary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Sub-category filter chips */}
      {subCats.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {subCats.map((sub) => (
            <button
              key={sub}
              onClick={() => setActiveSub(sub)}
              className={`px-3 py-1.5 text-[10px] font-sans font-semibold uppercase tracking-widest transition-colors ${
                activeSub === sub
                  ? "bg-secondary text-white"
                  : "bg-muted text-secondary/60 hover:bg-secondary/10 hover:text-secondary"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Product count */}
      <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/40 mb-6">
        {isLoading ? "Loading..." : `${displayed.length} piece${displayed.length !== 1 ? "s" : ""}`}
      </p>

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
              <div className="h-3 w-3/4 bg-muted animate-pulse rounded" />
              <div className="h-3 w-1/3 bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && displayed.length === 0 && (
        <div className="py-20 text-center">
          <p className="font-sans text-sm text-secondary/40">No pieces found in this collection yet.</p>
          <Link href="/collections" className="mt-4 inline-block font-sans text-[11px] uppercase tracking-widest text-primary border-b border-primary/40 pb-0.5">
            Browse All Collections
          </Link>
        </div>
      )}

      {/* Product grid */}
      {!isLoading && displayed.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
          {displayed.map((product) => (
            <CollectionProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
}

function CollectionProductCard({ product }: { product: Product }) {
  const [liked, setLiked] = useState(false);
  const image = product.mainImage ?? product.images?.[0]?.url;

  const originalPrice = product.originalPrice ?? 0;
  const currentPrice = product.price;
  const isOnSale = originalPrice > 0 && originalPrice !== currentPrice;
  const higherPrice = Math.max(originalPrice, currentPrice);
  const lowerPrice = Math.min(originalPrice, currentPrice);
  const discount = isOnSale ? Math.round(((higherPrice - lowerPrice) / higherPrice) * 100) : 0;

  return (
    <div className="group">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted rounded-sm mb-3">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-muted to-border" />
        )}

        {/* Sale badge */}
        {isOnSale && discount > 0 && (
          <span className="absolute top-3 left-3 text-[9px] font-sans font-bold uppercase tracking-widest bg-primary text-secondary px-2 py-1 z-10">
            -{discount}%
          </span>
        )}

        {/* Sold out badge */}
        {product.countInStock === 0 && (
          <span className="absolute top-3 left-3 text-[9px] font-sans font-bold uppercase tracking-widest bg-secondary text-white px-2 py-1 z-10">
            Sold Out
          </span>
        )}

        {/* Wishlist */}
        <button
          onClick={(e) => { e.preventDefault(); setLiked((l) => !l); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white flex items-center justify-center shadow-sm z-10 transition-colors"
        >
          <Heart size={14} className={liked ? "text-primary fill-primary" : "text-secondary"} />
        </button>

        {/* Add to Cart slide-up */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
          <Link
            href={`/products/${product._id}`}
            className="block w-full py-3 bg-secondary/95 text-white text-[10px] font-sans font-semibold uppercase tracking-widest text-center hover:bg-secondary transition-colors"
          >
            View Product
          </Link>
        </div>
      </div>

      <Link href={`/products/${product._id}`} className="block">
        <p className="text-[10px] font-sans text-muted-foreground uppercase tracking-widest mb-1">
          {product.category?.sub ?? product.category?.main}
        </p>
        <p className="font-sans text-sm font-medium text-secondary leading-snug mb-1.5 group-hover:text-primary transition-colors line-clamp-2">
          {product.name}
        </p>
        <div className="flex items-center gap-2">
          <span className="font-sans text-sm font-semibold text-secondary">
            ₦{product.price.toLocaleString()}
          </span>
          {isOnSale && discount > 0 && (
            <span className="font-sans text-xs text-muted-foreground line-through">
              ₦{product.originalPrice!.toLocaleString()}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
