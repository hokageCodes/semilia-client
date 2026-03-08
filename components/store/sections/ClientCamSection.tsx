import { Instagram } from "lucide-react";

const SHOTS = [
  {
    src: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80",
    handle: "@adaeze.styles",
    offset: "lg:mt-0",
    aspect: "aspect-[3/4]",
  },
  {
    src: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80",
    handle: "@chisom.wears",
    offset: "lg:mt-16",
    aspect: "aspect-[4/5]",
  },
  {
    src: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=600&q=80",
    handle: "@funmi.lagos",
    offset: "lg:mt-6",
    aspect: "aspect-[3/4]",
  },
  {
    src: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
    handle: "@temi.ade",
    offset: "lg:mt-20",
    aspect: "aspect-[3/4]",
  },
];

export default function ClientCamSection() {
  return (
    <section className="py-20 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-3">
            Tag us @semilia
          </p>
          <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight">
            Client Cam
          </h2>
          <p className="font-sans text-sm text-secondary/50 mt-3 max-w-sm">
            Real people. Real outfits. Share yours for a chance to be featured.
          </p>
        </div>

        {/* Staggered grid — desktop */}
        <div className="hidden lg:flex items-start gap-4">
          {SHOTS.map((shot) => (
            <div
              key={shot.handle}
              className={`flex-1 group relative overflow-hidden rounded-sm bg-muted ${shot.offset}`}
            >
              <div className={`relative ${shot.aspect} w-full overflow-hidden`}>
                <img
                  src={shot.src}
                  alt={shot.handle}
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-secondary/0 group-hover:bg-secondary/30 transition-colors duration-300" />
                {/* Handle */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="flex items-center gap-1.5 bg-white/90 px-3 py-1.5 rounded-sm">
                    <Instagram size={11} className="text-secondary" />
                    <span className="font-sans text-[10px] font-semibold text-secondary tracking-wide">
                      {shot.handle}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile grid — 2×2 simple */}
        <div className="grid grid-cols-2 gap-3 lg:hidden">
          {SHOTS.map((shot) => (
            <div
              key={shot.handle}
              className="relative aspect-[3/4] overflow-hidden rounded-sm bg-muted group"
            >
              <img
                src={shot.src}
                alt={shot.handle}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-secondary/60 to-transparent p-3">
                <div className="flex items-center gap-1">
                  <Instagram size={9} className="text-white/70" />
                  <span className="font-sans text-[9px] text-white/70 tracking-wide">
                    {shot.handle}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
