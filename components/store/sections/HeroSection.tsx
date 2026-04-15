import Link from "next/link";

function getCollectionSeason(): string {
  const now = new Date();
  const month = now.getMonth() + 1; // 1–12
  const year = now.getFullYear();

  if (month === 1) return `Resort ${year}`;                        // Jan
  if (month >= 2 && month <= 7) return `Spring · Summer ${year}`; // Feb–Jul
  return `Autumn · Winter ${year}`;                                // Aug–Dec
}

export default function HeroSection() {
  const season = getCollectionSeason();
  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .fu1 { animation: fadeUp 0.9s cubic-bezier(0.77,0,0.175,1) 0.05s both; }
        .fu2 { animation: fadeUp 0.9s cubic-bezier(0.77,0,0.175,1) 0.2s  both; }
        .fu3 { animation: fadeUp 0.9s cubic-bezier(0.77,0,0.175,1) 0.35s both; }
        .fu4 { animation: fadeUp 0.9s cubic-bezier(0.77,0,0.175,1) 0.5s  both; }
      `}</style>

      <section className="relative w-full bg-white overflow-hidden flex flex-col" style={{ height: "95dvh" }}>

        {/* Giant watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden" style={{ minHeight: '180px' }}>
          <span
            className="font-display font-bold text-secondary leading-none whitespace-nowrap"
            style={{ fontSize: "22vw", opacity: 0.04, letterSpacing: "-0.05em", minHeight: '120px', display: 'inline-block' }}
            aria-hidden="true"
          >
            SEMILIA
          </span>
        </div>

        {/* Top gold line */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        {/* Gold corner bracket — top left */}
        <div className="absolute top-6 left-6 w-12 h-12 border-t-[1.5px] border-l-[1.5px] border-primary/70" />
        {/* Gold corner bracket — bottom right */}
        <div className="absolute bottom-6 right-6 w-12 h-12 border-b-[1.5px] border-r-[1.5px] border-primary/70" />

        {/* ── CENTERED CONTENT ────────────────────── */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-2 lg:px-28 py-20" style={{ minHeight: "420px", height: "92vh" }}>

          {/* Eyebrow */}
          <div className="fu1 flex items-center justify-center gap-3 mb-8">
            <div className="h-px w-7 bg-primary flex-shrink-0" />
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.38em] text-primary">
              {season}
            </p>
            <div className="h-px w-7 bg-primary flex-shrink-0" />
          </div>

          {/* Headline */}
          <h1 className="fu2 mb-6 leading-[1.02]">
            <span className="block font-display text-secondary" style={{ fontSize: "clamp(3.5rem, 7vw, 7rem)" }}>
              Dressed in
            </span>
            <span
              className="block font-display italic text-primary"
              style={{ fontSize: "clamp(3.5rem, 7vw, 7rem)" }}
            >
              Heritage.
            </span>
          </h1>

          {/* Thin rule + dot */}
          <div className="fu3 flex items-center justify-center gap-2 mb-7">
            <div className="h-px w-16 bg-secondary/15" />
            <div className="w-1 h-1 rounded-full bg-primary/60" />
            <div className="h-px w-16 bg-secondary/15" />
          </div>

          {/* Body copy */}
          <p className="fu3 text-secondary/50 font-sans text-sm lg:text-base leading-relaxed mb-10 max-w-md">
            Luxury African fashion crafted for the modern woman and man, with
            each piece rooted in culture.
          </p>

          {/* CTA row */}
          <div className="fu4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/products?category=Women"
              className="group relative px-8 py-4 bg-primary text-secondary text-[11px] font-bold font-sans uppercase tracking-widest overflow-hidden shadow-gold"
            >
              <span className="relative z-10">Shop Women</span>
              <span className="absolute inset-0 bg-secondary/10 -translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </Link>

            <Link
              href="/products?category=Men"
              className="px-8 py-4 border border-secondary/20 text-secondary/70 text-[11px] font-bold font-sans uppercase tracking-widest hover:border-primary hover:text-primary transition-colors"
            >
              Shop Men
            </Link>

          </div>
        </div>


      </section>
    </>
  );
}
