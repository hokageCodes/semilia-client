"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchCollections, type Collection } from "../../../lib/api/collections";

function getCurrentSeason(): string {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  return month < 6 ? `Spring / Summer ${year}` : `Autumn / Winter ${year}`;
}

const CURRENT_SEASON = getCurrentSeason();

export default function FeaturedCollectionsSection() {
  const { data: collections = [], isLoading, isError } = useQuery<Collection[]>({
    queryKey: ["collections"],
    queryFn: fetchCollections,
  });

  if (isLoading) {
    return (
      <section className="py-16 px-4 lg:px-10 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8">
            <div className="h-8 w-56 bg-muted animate-pulse rounded" />
            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-muted animate-pulse rounded-sm" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-16 px-4 lg:px-10 bg-background">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-serif text-3xl lg:text-4xl text-secondary mb-3">Shop By Categories</h2>
          <p className="text-sm text-muted-foreground font-sans">Could not load collections at this time, please refresh and try again.</p>
        </div>
      </section>
    );
  }

  if (collections.length === 0) {
    return (
      <section className="py-16 px-4 lg:px-10 bg-background">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-serif text-3xl lg:text-4xl text-secondary mb-3">Shop By Categories</h2>
          <p className="text-sm text-muted-foreground font-sans">No collections yet — add them from the admin panel.</p>
        </div>
      </section>
    );
  }

  const displayed = collections.slice(0, 4);
  const count = displayed.length;

  const gridClass =
    count === 1
      ? "grid grid-cols-1 gap-3 max-w-xs mx-auto"
      : count === 2
      ? "grid grid-cols-2 gap-3"
      : count === 3
      ? "grid grid-cols-2 md:grid-cols-3 gap-3"
      : "grid grid-cols-2 lg:grid-cols-4 gap-3";

  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col items-center lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
                {CURRENT_SEASON}
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight text-center lg:text-left">
                Our Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="hidden lg:flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
            >
              View All <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Grid */}
        <div className={gridClass}>
          {displayed.map((col) => (
            <Link
              key={col._id}
              href={`/collections/${col._id}`}
              className="group relative aspect-[3/4] overflow-hidden bg-secondary rounded-sm"
            >
              {/* Image */}
              {col.bannerImage ? (
                <img
                  src={col.bannerImage}
                  alt={col.name}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-secondary-light to-secondary" />
              )}

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/10 to-transparent" />

              {/* Text */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="font-serif text-xl text-white leading-tight mb-2">
                  {col.name}
                </p>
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

        {/* Mobile CTA */}
        <div className="flex justify-center mt-6 lg:hidden">
          <Link
            href="/categories"
            className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
          >
            View All <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}
