import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore Semilia's curated collections — seasonal edits and themed drops of contemporary African fashion.",
  openGraph: {
    title: "Collections — Semilia",
    description: "Explore Semilia's curated seasonal collections.",
    url: "/collections",
  },
};

export default function CollectionsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
