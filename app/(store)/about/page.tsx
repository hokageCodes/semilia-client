import Link from "next/link";

export const metadata = {
  title: "About",
  description: "The story behind Semilia by Tailorgirl Fashion — a contemporary African fashion brand rooted in culture, craftsmanship, and intentional design.",
};

export default function AboutPage() {
  return (
    <div className="min-h-[70vh] max-w-3xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Our Story
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          About Semilia
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
        <p className="font-sans text-base text-secondary/70 leading-relaxed mb-5">
          Semilia is a luxury African fashion house rooted in heritage and crafted for the modern wardrobe.
          Every piece is thoughtfully designed to celebrate the richness of African culture while meeting the
          demands of contemporary living.
        </p>
        <p className="font-sans text-base text-secondary/70 leading-relaxed mb-5">
          We believe fashion is a language — a way to express identity, honour lineage, and move boldly through
          the world. Semilia exists to give that language a voice.
        </p>
        <p className="font-sans text-base text-secondary/70 leading-relaxed">
          From hand-selected fabrics to meticulous finishing, each garment passes through the hands of skilled
          artisans who understand that luxury is in the details.
        </p>
      </div>
      <Link
        href="/products"
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors"
      >
        Shop the Collection
      </Link>
    </div>
  );
}
