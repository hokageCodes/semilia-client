import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LogbookCarousel from "./LogbookCarousel";

interface LogbookEntry {
  id: string;
  src: string;
  caption: string;
}

async function getEntries(): Promise<LogbookEntry[]> {
  try {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/api/logbook`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 5).map((e: any, i: number) => ({
      id: String(i + 1).padStart(2, "0"),
      src: e.image,
      caption: e.caption,
    }));
  } catch {
    return [];
  }
}

export default async function LogbookSection() {
  const entries = await getEntries();

  return (
    <section className="py-16 px-4 lg:px-10 bg-secondary">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
              Behind The Lens
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl text-white leading-tight">
              Logbook
            </h2>
          </div>
          <Link
            href="/new-in"
            className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors mt-4 lg:mt-0"
          >
            Shop New Arrivals <ArrowRight size={12} />
          </Link>
        </div>

        <LogbookCarousel entries={entries} />

      </div>
    </section>
  );
}
