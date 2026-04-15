"use client";
import { useState } from "react";

export interface LogbookEntry {
  id: string;
  src: string;
  caption: string;
}

export default function LogbookCarousel({ entries }: { entries: LogbookEntry[] }) {
  const [current, setCurrent] = useState(0);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 rounded-2xl border border-primary/30 bg-white/5">
        <p className="font-sans text-xs uppercase tracking-widest text-primary/70 mb-1">No entries yet</p>
        <p className="font-sans text-[11px] text-white/40">Add logbook entries from the admin dashboard</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 lg:gap-10 items-stretch">

      {/* Left: large featured image */}
      <div className="flex-[2] min-w-0">
        <div className="relative w-full h-full min-h-[420px] lg:min-h-[520px] rounded-2xl overflow-hidden bg-black flex items-center justify-center">
          <img
            src={entries[current].src}
            alt={entries[current].caption}
            className="w-full h-full object-contain transition-opacity duration-500"
          />
        </div>
      </div>

      {/* Right: list of entries */}
      <div className="flex-[1] min-w-0 flex flex-col justify-center gap-0 divide-y divide-white/10">
        {entries.map((entry, i) => (
          <button
            key={entry.id}
            onClick={() => setCurrent(i)}
            className={`group flex items-center gap-4 py-4 text-left transition-all duration-200 ${
              i === current ? "opacity-100" : "opacity-40 hover:opacity-70"
            }`}
            aria-label={`Show entry: ${entry.caption}`}
          >
            {/* Thumbnail */}
            <div className={`w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border transition-all duration-200 ${
              i === current ? "border-primary" : "border-white/10"
            }`}>
              <img
                src={entry.src}
                alt={entry.caption}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-sans text-[8px] font-bold uppercase tracking-[0.3em] text-primary mb-1">
                {entry.id}
              </p>
              <p className="font-serif text-sm text-white leading-snug line-clamp-2">
                {entry.caption}
              </p>
              {i === current && (
                <p className="font-sans text-[9px] uppercase tracking-widest text-primary/70 mt-1.5">
                  Viewing ↑
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

    </div>
  );
}
