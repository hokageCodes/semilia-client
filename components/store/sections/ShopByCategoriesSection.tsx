import Link from "next/link";
import { ArrowRight } from "lucide-react";

const COLLECTIONS = [
  {
    label: "Dresses",
    href: "/products?category=Women&sub=dresses",
    categories: [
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
    categories: [
      { label: "Adire Tops", href: "/products?category=Women&sub=adire-tops" },
      { label: "Casual Tops", href: "/products?category=Women&sub=casual-tops" },
      { label: "Blouses", href: "/products?category=Women&sub=blouses" },
      { label: "Crop Tops", href: "/products?category=Women&sub=crop-tops" },
    ],
  },
  {
    label: "Co-ords",
    href: "/products?category=Women&sub=co-ords",
    categories: [
      { label: "Adire Co-ords", href: "/products?category=Women&sub=adire-co-ords" },
      { label: "Casual Co-ords", href: "/products?category=Women&sub=casual-co-ords" },
      { label: "Formal Co-ords", href: "/products?category=Women&sub=formal-co-ords" },
    ],
  },
  {
    label: "Men Outfits",
    href: "/products?category=Men&sub=men-outfits",
    categories: [
      { label: "Adire Outfits", href: "/products?category=Men&sub=adire-outfits" },
      { label: "Adire Pants", href: "/products?category=Men&sub=adire-pants" },
      { label: "Casual Wear", href: "/products?category=Men&sub=casual-wear" },
      { label: "Formal Wear", href: "/products?category=Men&sub=formal-wear" },
    ],
  },
];

export default function ShopByCategoriesSection() {
  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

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

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {COLLECTIONS.map((col) => (
            <div key={col.label}>
              <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-primary mb-4">
                {col.label}
              </p>
              <ul className="space-y-3">
                {col.categories.map((cat) => (
                  <li key={cat.label}>
                    <Link
                      href={cat.href}
                      className="font-sans text-sm text-secondary/60 uppercase tracking-widest hover:text-primary transition-colors"
                    >
                      {cat.label}
                    </Link>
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
