"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { fetchCollections } from "../../../lib/api/collections";

export default function CollectionsPage() {
  const { data: collections = [], isLoading } = useQuery({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  return (
    <div className="px-4 lg:px-10 py-10 max-w-7xl mx-auto">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8">
        <Link href="/" className="text-[10px] font-sans uppercase tracking-widest text-secondary/40 hover:text-primary transition-colors">Home</Link>
        <span className="text-secondary/20 text-[10px]">/</span>
        <span className="text-[10px] font-sans uppercase tracking-widest text-secondary">Categories</span>
      </div>

      {/* Header */}
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Shop By Collection
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight">
          Our Collections
        </h1>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {collections.map((col, i) => (
            <Link
              key={col._id}
              href={`/collections/${col._id}`}
              className={`group relative overflow-hidden bg-secondary rounded-sm ${
                i === 0 ? "col-span-2 lg:col-span-2 aspect-[16/9]" : "aspect-[3/4]"
              }`}
            >
              {col.bannerImage ? (
                <img
                  src={col.bannerImage}
                  alt={col.name}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-secondary/80 to-secondary" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="font-serif text-2xl lg:text-3xl text-white leading-tight mb-1">
                  {col.name}
                </p>
                {col.season && (
                  <p className="text-[10px] font-sans text-white/40 uppercase tracking-widest mb-2">
                    {col.season}
                  </p>
                )}
                <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-primary flex items-center gap-1">
                  Shop Now
                  <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                    →
                  </span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
