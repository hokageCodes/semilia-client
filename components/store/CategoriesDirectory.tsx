"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "../../lib/api/products";

type CategoryLink = { label: string; href: string };
type CollectionGroup = { label: string; href: string; items: CategoryLink[] };
type TopCategory = { label: string; href: string; collections: CollectionGroup[] };

const CATEGORIES: TopCategory[] = [
  {
    label: "Female",
    href: "/products?category=Female",
    collections: [
      {
        label: "Dresses",
        href: "/products?category=Women&sub=dresses",
        items: [
          { label: "Adire Dresses", href: "/products?category=Women&sub=adire-dresses" },
          { label: "Midi Dresses", href: "/products?category=Women&sub=midi-dresses" },
          { label: "Maxi Dresses", href: "/products?category=Women&sub=maxi-dresses" },
          { label: "Mini Dresses", href: "/products?category=Women&sub=mini-dresses" },
          { label: "Office Fashion", href: "/products?category=Women&sub=office-fashion" },
        ],
      },
      {
        label: "Tops",
        href: "/products?category=Women&sub=tops",
        items: [
          { label: "Adire Tops", href: "/products?category=Women&sub=adire-tops" },
          { label: "Casual Tops", href: "/products?category=Women&sub=casual-tops" },
          { label: "Blouses", href: "/products?category=Women&sub=blouses" },
          { label: "Crop Tops", href: "/products?category=Women&sub=crop-tops" },
        ],
      },
      {
        label: "Co-ords",
        href: "/products?category=Women&sub=co-ords",
        items: [
          { label: "Adire Co-ords", href: "/products?category=Women&sub=adire-co-ords" },
          { label: "Casual Co-ords", href: "/products?category=Women&sub=casual-co-ords" },
          { label: "Formal Co-ords", href: "/products?category=Women&sub=formal-co-ords" },
        ],
      },
    ],
  },
  {
    label: "Male",
    href: "/products?category=Male",
    collections: [
      {
        label: "Men Outfits",
        href: "/products?category=Men&sub=men-outfits",
        items: [
          { label: "Adire Outfits", href: "/products?category=Men&sub=adire-outfits" },
          { label: "Adire Pants", href: "/products?category=Men&sub=adire-pants" },
          { label: "Casual Wear", href: "/products?category=Men&sub=casual-wear" },
          { label: "Formal Wear", href: "/products?category=Men&sub=formal-wear" },
        ],
      },
    ],
  },
  {
    label: "Kids",
    href: "/products?category=Kids",
    collections: [],
  },
  {
    label: "New Arrivals",
    href: "/new-in",
    collections: [],
  },
  {
    label: "Sale",
    href: "/products?sale=true",
    collections: [],
  },
];

function normalizeCategoryLabel(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export default function CategoriesDirectory() {
  const { data } = useQuery({
    queryKey: ["categories-directory-availability"],
    queryFn: () => fetchProducts({ status: "active", limit: 200 }),
  });

  const availableMain = new Set((data?.products ?? []).map((p) => p.category?.main).filter(Boolean));
  const availableSub = new Set(
    (data?.products ?? [])
      .map((p) => p.category?.sub)
      .filter(Boolean)
      .map((sub) => normalizeCategoryLabel(sub as string))
  );

  const femaleMaleAvailable =
    availableMain.has("Women") ||
    (CATEGORIES[0].collections?.some((c) =>
      c.items.some((item) => availableSub.has(normalizeCategoryLabel(item.label)))
    ) ??
      false);
  const maleSectionAvailable =
    availableMain.has("Men") ||
    (CATEGORIES[1].collections?.some((c) =>
      c.items.some((item) => availableSub.has(normalizeCategoryLabel(item.label)))
    ) ??
      false);

  const visibleCategories = CATEGORIES.filter((cat) => {
    if (cat.collections.length === 0) {
      if (cat.label === "Kids") return availableMain.has("Kids");
      return true;
    }
    if (cat.label === "Female") return femaleMaleAvailable;
    if (cat.label === "Male") return maleSectionAvailable;
    return cat.collections.some((collection) =>
      collection.items.some((item) => availableSub.has(normalizeCategoryLabel(item.label)))
    );
  });

  return (
    <div className="bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-6 lg:px-10 pt-20 pb-12">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.38em] text-primary mb-3">Browse</p>
        <h1 className="font-serif text-5xl lg:text-6xl text-secondary leading-tight">Shop By Category</h1>
        <div className="mt-8 h-px bg-secondary/10" />
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-10 pb-10">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.35em] text-secondary/40 mb-4">
          Shop by gender
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/products?category=Female"
            className="group flex flex-col justify-between rounded-sm border border-secondary/15 bg-white p-8 hover:border-primary/50 hover:bg-primary/5 transition-colors min-h-[140px]"
          >
            <span className="font-serif text-3xl text-secondary group-hover:text-primary transition-colors">Female</span>
            <span className="font-sans text-[10px] uppercase tracking-widest text-secondary/45 mt-4 inline-flex items-center gap-2">
              Shop women&apos;s styles <ArrowRight size={12} className="text-primary" />
            </span>
          </Link>
          <Link
            href="/products?category=Male"
            className="group flex flex-col justify-between rounded-sm border border-secondary/15 bg-white p-8 hover:border-primary/50 hover:bg-primary/5 transition-colors min-h-[140px]"
          >
            <span className="font-serif text-3xl text-secondary group-hover:text-primary transition-colors">Male</span>
            <span className="font-sans text-[10px] uppercase tracking-widest text-secondary/45 mt-4 inline-flex items-center gap-2">
              Shop men&apos;s styles <ArrowRight size={12} className="text-primary" />
            </span>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 lg:px-10 pb-28 space-y-0">
        {visibleCategories.map((cat, ci) => {
          const visibleCollections = cat.collections.map((collection) => ({
            ...collection,
            items: collection.items.filter((item) => availableSub.has(normalizeCategoryLabel(item.label))),
          })).filter((collection) => collection.items.length > 0);

          return (
            <div key={cat.label} className="border-b border-secondary/8 py-12 lg:py-16">
              <div className="flex flex-col lg:flex-row lg:gap-16">
                <div className="flex-shrink-0 lg:w-48 mb-8 lg:mb-0 flex flex-row lg:flex-col items-baseline lg:items-start gap-4 lg:gap-3">
                  <span className="font-serif text-4xl lg:text-5xl font-bold text-primary/15 leading-none tabular-nums select-none">
                    {String(ci + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-serif text-2xl lg:text-3xl text-secondary leading-none">{cat.label}</h2>
                  <Link
                    href={cat.href}
                    className="hidden lg:inline-flex items-center gap-1 mt-3 font-sans text-[9px] font-semibold uppercase tracking-widest text-primary border-b border-primary/30 hover:border-primary pb-0.5 transition-colors"
                  >
                    Shop All <ArrowRight size={9} />
                  </Link>
                </div>

                <div className="flex-1">
                  {visibleCollections.length > 0 ? (
                    <div className="space-y-8">
                      {visibleCollections.map((collection) => (
                        <div key={collection.label}>
                          <Link href={collection.href} className="group inline-flex items-center gap-2 mb-3">
                            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-secondary/60 group-hover:text-secondary transition-colors">
                              {collection.label}
                            </span>
                            <ArrowRight size={10} className="text-secondary/20 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                          </Link>
                          <div className="flex flex-wrap gap-2">
                            {collection.items.map((item) => (
                              <Link
                                key={item.href}
                                href={item.href}
                                className="inline-flex items-center px-4 py-2 rounded-full border border-secondary/15 bg-white font-sans text-xs text-secondary/70 hover:border-primary/40 hover:text-secondary transition-colors"
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center h-full">
                      <Link
                        href={cat.href}
                        className="group inline-flex items-center gap-2 px-6 py-3 rounded-full border border-secondary/15 bg-white hover:border-primary hover:bg-primary/5 transition-all duration-150"
                      >
                        <span className="font-sans text-sm font-semibold text-secondary group-hover:text-primary transition-colors">
                          Shop {cat.label}
                        </span>
                        <ArrowRight size={13} className="text-secondary/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
