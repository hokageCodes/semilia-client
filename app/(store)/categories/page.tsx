import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Shop By Category — Semilia",
  description: "Browse all Semilia categories — Women, Men, Kids, New Arrivals and Sale.",
};

const CATEGORIES = [
  {
    label: "Women",
    href: "/products?category=Women",
    collections: [
      {
        label: "Dresses",
        href: "/products?category=dresses",
        items: [
          { label: "Adire Dresses", href: "/products?category=dresses&sub=adire-dresses" },
          { label: "Midi Dresses", href: "/products?category=dresses&sub=midi-dresses" },
          { label: "Maxi Dresses", href: "/products?category=dresses&sub=maxi-dresses" },
          { label: "Mini Dresses", href: "/products?category=dresses&sub=mini-dresses" },
          { label: "Office Fashion", href: "/products?category=dresses&sub=office-fashion" },
        ],
      },
      {
        label: "Tops",
        href: "/products?category=tops",
        items: [
          { label: "Adire Tops", href: "/products?category=tops&sub=adire-tops" },
          { label: "Casual Tops", href: "/products?category=tops&sub=casual-tops" },
          { label: "Blouses", href: "/products?category=tops&sub=blouses" },
          { label: "Crop Tops", href: "/products?category=tops&sub=crop-tops" },
        ],
      },
      {
        label: "Co-ords",
        href: "/products?category=co-ords",
        items: [
          { label: "Adire Co-ords", href: "/products?category=co-ords&sub=adire-co-ords" },
          { label: "Casual Co-ords", href: "/products?category=co-ords&sub=casual-co-ords" },
          { label: "Formal Co-ords", href: "/products?category=co-ords&sub=formal-co-ords" },
        ],
      },
    ],
  },
  {
    label: "Men",
    href: "/products?category=Men",
    collections: [
      {
        label: "Men Outfits",
        href: "/products?category=men",
        items: [
          { label: "Adire Outfits", href: "/products?category=men&sub=adire-outfits" },
          { label: "Adire Pants", href: "/products?category=men&sub=adire-pants" },
          { label: "Casual Wear", href: "/products?category=men&sub=casual-wear" },
          { label: "Formal Wear", href: "/products?category=men&sub=formal-wear" },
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

export default function CategoriesPage() {
  return (
    <div className="bg-background min-h-screen">

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 lg:px-10 pt-20 pb-12">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.38em] text-primary mb-3">Browse</p>
        <h1 className="font-serif text-5xl lg:text-6xl text-secondary leading-tight">Shop By Category</h1>
        <div className="mt-8 h-px bg-secondary/10" />
      </div>

      {/* Category rows */}
      <div className="max-w-6xl mx-auto px-6 lg:px-10 pb-28 space-y-0">
        {CATEGORIES.map((cat, ci) => (
          <div key={cat.label} className="border-b border-secondary/8 py-12 lg:py-16">
            <div className="flex flex-col lg:flex-row lg:gap-16">

              {/* Left — category identity */}
              <div className="flex-shrink-0 lg:w-48 mb-8 lg:mb-0 flex flex-row lg:flex-col items-baseline lg:items-start gap-4 lg:gap-3">
                <span className="font-serif text-4xl lg:text-5xl font-bold text-primary/15 leading-none tabular-nums select-none">
                  0{ci + 1}
                </span>
                <h2 className="font-serif text-2xl lg:text-3xl text-secondary leading-none">
                  {cat.label}
                </h2>
                <Link
                  href={cat.href}
                  className="hidden lg:inline-flex items-center gap-1 mt-3 font-sans text-[9px] font-semibold uppercase tracking-widest text-primary border-b border-primary/30 hover:border-primary pb-0.5 transition-colors"
                >
                  Shop All <ArrowRight size={9} />
                </Link>
              </div>

              {/* Right — collections + pills */}
              <div className="flex-1">
                {cat.collections.length > 0 ? (
                  <div className="space-y-8">
                    {cat.collections.map((col) => (
                      <div key={col.label}>
                        <Link
                          href={col.href}
                          className="group inline-flex items-center gap-2 mb-3"
                        >
                          <span className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-secondary/60 group-hover:text-secondary transition-colors">
                            {col.label}
                          </span>
                          <ArrowRight size={10} className="text-secondary/20 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </Link>
                        <div className="flex flex-wrap gap-2">
                          {col.items.map((item) => (
                            <span
                              key={item.href}
                              className="inline-flex items-center px-4 py-2 rounded-full border border-secondary/15 bg-white font-sans text-xs text-secondary/70 cursor-default select-none"
                            >
                              {item.label}
                            </span>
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
        ))}
      </div>
    </div>
  );
}
