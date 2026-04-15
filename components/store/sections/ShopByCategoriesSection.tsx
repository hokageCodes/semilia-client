import Link from "next/link";
import { ArrowRight } from "lucide-react";


const COLLECTIONS = [
  {
    label: "Dresses",
    href: "/products?category=dresses",
    categories: [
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
    categories: [
      { label: "Adire Tops", href: "/products?category=tops&sub=adire-tops" },
      { label: "Casual Tops", href: "/products?category=tops&sub=casual-tops" },
      { label: "Blouses", href: "/products?category=tops&sub=blouses" },
      { label: "Crop Tops", href: "/products?category=tops&sub=crop-tops" },
    ],
  },
  {
    label: "Co-ords",
    href: "/products?category=co-ords",
    categories: [
      { label: "Adire Co-ords", href: "/products?category=co-ords&sub=adire-co-ords" },
      { label: "Casual Co-ords", href: "/products?category=co-ords&sub=casual-co-ords" },
      { label: "Formal Co-ords", href: "/products?category=co-ords&sub=formal-co-ords" },
    ],
  },
  {
    label: "Men Outfits",
    href: "/products?category=men",
    categories: [
      { label: "Adire Outfits", href: "/products?category=men&sub=adire-outfits" },
      { label: "Adire Pants", href: "/products?category=men&sub=adire-pants" },
      { label: "Casual Wear", href: "/products?category=men&sub=casual-wear" },
      { label: "Formal Wear", href: "/products?category=men&sub=formal-wear" },
    ],
  },
];

export default function ShopByCategoriesSection() {
  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-10 min-h-[80px]">
          <div>
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
              Browse
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight">
              Our Collections
            </h2>
          </div>
          <Link
            href="/products"
            className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors mt-4 lg:mt-0"
          >
            View All Products <ArrowRight size={12} />
          </Link>
        </div>

        {/* 4-column grouped list */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {COLLECTIONS.map((col) => (
            <div key={col.label}>
              {/* Collection heading */}
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-4">
                {col.label}
              </p>

              {/* Category list */}
              <ul className="space-y-3">
                {col.categories.map((cat) => (
                  <li key={cat.label}>
                    <p className="font-sans text-sm text-secondary/60 uppercase tracking-widest">
                      {cat.label}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
