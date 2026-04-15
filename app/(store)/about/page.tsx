import Link from "next/link";
import Image from "next/image";
import { Feather, PenLine } from "lucide-react";

export const metadata = {
  title: "About",
  description: "The story behind Semilia by Tailorgirl Fashion — a contemporary African fashion brand rooted in culture, craftsmanship, and intentional design.",
};

export default function AboutPage() {
  return (
    <div className="min-h-[70vh] max-w-3xl mx-auto px-6 lg:px-10 py-20">
      <section className="mb-10">
        <span className="text-xs font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2 block">
          Our Story
        </span>
        <h1 className="font-serif text-5xl lg:text-6xl text-secondary leading-tight mb-7">
          About Semilia
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
        <p className="font-sans text-base md:text-[17px] text-secondary/80 leading-relaxed mb-5">
          Semilia is a luxury African fashion house rooted in heritage and crafted for the modern wardrobe. Every piece is thoughtfully designed to celebrate the richness of African culture while meeting the demands of contemporary living.
        </p>
        <p className="font-sans text-base md:text-[17px] text-secondary/80 leading-relaxed mb-5">
          We believe fashion is a language — a way to express identity, honour lineage, and move boldly through the world. Semilia exists to give that language a voice.
        </p>
        <p className="font-sans text-base md:text-[17px] text-secondary/80 leading-relaxed">
          From hand-selected fabrics to meticulous finishing, each garment passes through the hands of skilled artisans who understand that luxury is in the details.
        </p>
      </section>

      {/* Mission & Vision Section */}
      <section className="mb-16 flex flex-col items-center md:items-start text-center md:text-left">
        <h2 className="font-serif text-3xl md:text-4xl text-secondary mb-3">Semilia Vision & Mission</h2>
        <div className="h-px w-12 bg-primary/40 mb-6 md:ml-0 md:mr-auto" />
        <p className="font-sans text-base md:text-[17px] text-secondary/80 max-w-2xl text-center md:text-left">
          Our vision is to become Africa’s leading fashion brand and manufacturing house for bold, feminine, elevated everyday wear, designed and produced locally, loved globally.
        </p>
      </section>

      {/* Founder Section */}
      <section className="mb-14 py-16 flex flex-col items-center gap-10">
        <div className="w-full max-w-xl h-80 md:h-[480px] relative rounded-2xl overflow-hidden border-2 border-primary/30 shadow-xl">
          <Image
            src="/founder.png" // Place founder image in public/founder.png
            alt="Founder portrait"
            fill
            style={{ objectFit: 'cover', objectPosition: 'top center' }}
            sizes="(max-width: 1280px) 100vw, 600px"
            priority
          />
        </div>
        <div className="flex flex-col justify-center text-center items-center w-full max-w-2xl">
          <h2 className="font-serif text-2xl md:text-3xl text-secondary mb-2">Meet the Founder</h2>
          <h3 className="font-sans text-primary text-base md:text-lg uppercase tracking-widest mb-4 font-semibold">Tailorgirl</h3>
          <blockquote className="relative font-serif text-lg md:text-xl text-secondary/90 leading-relaxed pl-8 pr-4 py-6 border-l-4 border-primary/60 bg-primary/5 rounded-md shadow-sm">
            <span className="absolute left-2 top-2 text-3xl text-primary/40 select-none">“</span>
            I believe that African fashion should be in every household and for us to do that we, Africans need to create a structure around it and embrace our own fully. The first step is to create beautiful fashion that reflects us boldly before we even speak
          </blockquote>
        </div>
        <div className="flex justify-center w-full mt-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-secondary text-white font-sans text-xs md:text-sm uppercase tracking-widest hover:bg-secondary/90 transition-colors"
          >
            Shop the Collection
          </Link>
        </div>
      </section>
    </div>
   );
  }
