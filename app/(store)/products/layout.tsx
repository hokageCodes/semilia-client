import type { Metadata, ReactNode } from "next";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the full Semilia collection — Adire dresses, co-ords, tops, and men's outfits. Contemporary African fashion crafted with intention.",
  openGraph: {
    title: "Shop — Semilia",
    description: "Browse the full Semilia collection of contemporary African fashion.",
    url: "/products",
  },
};

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
