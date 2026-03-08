import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ENTRIES = [
  {
    id: "01",
    src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    caption: "Lagos, Jan 2025",
  },
  {
    id: "02",
    src: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80",
    caption: "Studio Session",
  },
  {
    id: "03",
    src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
    caption: "SS 2025 Preview",
  },
  {
    id: "04",
    src: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80",
    caption: "Behind The Lens",
  },
  {
    id: "05",
    src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80",
    caption: "The Details",
  },
];

export default function LogbookSection() {
  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
              Behind The Lens
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight">
              Logbook
            </h2>
          </div>
          <p className="font-sans text-[10px] text-secondary/40 uppercase tracking-widest mt-2 lg:mt-0">
            SS 2025 — Lagos, Nigeria
          </p>
        </div>

        {/* Editorial grid */}
        <div className="flex flex-col gap-2.5">

          {/* Top row: big left + 2 stacked right */}
          <div className="flex flex-col lg:flex-row gap-2.5 lg:h-[560px]">

            {/* Primary large image */}
            <div className="relative w-full lg:w-[58%] aspect-[4/5] lg:aspect-auto lg:h-full overflow-hidden rounded-sm bg-muted group flex-shrink-0">
              <img
                src={ENTRIES[0].src}
                alt={ENTRIES[0].caption}
                className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/50 to-transparent" />
              <EntryLabel id={ENTRIES[0].id} caption={ENTRIES[0].caption} />
            </div>

            {/* Right column: 2 stacked */}
            <div className="flex flex-row lg:flex-col flex-1 gap-2.5">
              {ENTRIES.slice(1, 3).map((e) => (
                <div
                  key={e.id}
                  className="relative flex-1 min-h-[160px] lg:min-h-0 overflow-hidden rounded-sm bg-muted group"
                >
                  <img
                    src={e.src}
                    alt={e.caption}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-secondary/50 to-transparent" />
                  <EntryLabel id={e.id} caption={e.caption} />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom row: 2 landscape images */}
          <div className="grid grid-cols-2 gap-2.5">
            {ENTRIES.slice(3).map((e) => (
              <div
                key={e.id}
                className="relative aspect-[16/9] overflow-hidden rounded-sm bg-muted group"
              >
                <img
                  src={e.src}
                  alt={e.caption}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/50 to-transparent" />
                <EntryLabel id={e.id} caption={e.caption} />
              </div>
            ))}
          </div>

        </div>

        {/* CTA */}
        <div className="flex justify-center mt-10">
          <Link
            href="/new-in"
            className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
          >
            Shop New Arrivals <ArrowRight size={12} />
          </Link>
        </div>

      </div>
    </section>
  );
}

function EntryLabel({ id, caption }: { id: string; caption: string }) {
  return (
    <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
      <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-primary">
        {id}
      </span>
      <span className="w-4 h-px bg-white/40" />
      <span className="font-sans text-[9px] uppercase tracking-widest text-white/60">
        {caption}
      </span>
    </div>
  );
}
