const TESTIMONIALS = [
  {
    id: 1,
    quote:
      "I wore the Adire co-ord to my friend's introduction ceremony and I had strangers stopping me to ask where I got it. The quality is something else entirely.",
    name: "Adaeze O.",
    location: "Lagos, Nigeria",
    stars: 5,
  },
  {
    id: 2,
    quote:
      "Finally a brand that understands African luxury. The tailoring on my husband's outfit was immaculate — fitted perfectly without a single alteration needed.",
    name: "Funmi B.",
    location: "Abuja, Nigeria",
    stars: 5,
  },
  {
    id: 3,
    quote:
      "Ordered the kiddies dress for my daughter's naming ceremony. She looked like royalty. We got so many compliments, the photos came out beautifully.",
    name: "Chisom E.",
    location: "Port Harcourt, Nigeria",
    stars: 5,
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill={i < count ? "#C8B560" : "none"}
          stroke="#C8B560"
          strokeWidth="1"
        >
          <polygon points="6,1 7.5,4.5 11,4.8 8.5,7 9.2,11 6,9 2.8,11 3.5,7 1,4.8 4.5,4.5" />
        </svg>
      ))}
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="py-20 px-4 lg:px-10 bg-secondary overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-14">
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-3">
            What They Say
          </p>
          <h2 className="font-serif text-3xl lg:text-4xl text-white leading-tight">
            Worn With Love
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10">
          {TESTIMONIALS.map((t, idx) => (
            <div
              key={t.id}
              className={`relative flex flex-col p-8 lg:p-10 bg-secondary ${
                idx === 1 ? "md:bg-secondary/70" : ""
              }`}
            >
              {/* Gold quote mark */}
              <span
                className="font-serif text-[80px] leading-none text-primary/20 select-none absolute top-4 left-7"
                aria-hidden
              >
                "
              </span>

              <div className="relative z-10 flex flex-col flex-1 pt-8">
                <StarRating count={t.stars} />

                <p className="font-serif text-base lg:text-lg text-white/80 leading-relaxed mt-5 mb-8 flex-1 italic">
                  "{t.quote}"
                </p>

                <div className="border-t border-white/10 pt-5">
                  <p className="font-sans text-sm font-semibold text-white">
                    {t.name}
                  </p>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-white/40 mt-0.5">
                    {t.location}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
