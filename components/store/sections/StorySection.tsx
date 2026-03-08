import Link from "next/link";

export default function StorySection() {
  return (
    <section className="py-16 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center">

          {/* Image */}
          <div className="w-full lg:w-1/2 flex-shrink-0">
            <div className="relative aspect-[4/3] lg:aspect-[16/10] overflow-hidden rounded-sm bg-muted">
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80"
                alt="Semilia artisan at work"
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            </div>
          </div>

          {/* Text */}
          <div className="w-full lg:w-1/2 flex flex-col items-center text-center lg:items-start lg:text-left">
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-4">
              The Heritage
            </p>
            <h2 className="font-serif text-3xl lg:text-5xl text-secondary leading-tight mb-6">
              Crafted With<br />
              <span className="italic text-primary">Intention.</span>
            </h2>
            <p className="font-sans text-sm text-secondary/70 leading-relaxed mb-6 max-w-md">
              Every Semilia piece is born from a deep reverence for African craft and culture.
              We work with skilled artisans to bring heritage techniques — Adire, hand-weaving,
              and bespoke tailoring — into the modern wardrobe. Fashion that tells a story.
            </p>

            {/* CTA */}
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-widest text-secondary border-b-2 border-primary pb-0.5 hover:text-primary transition-colors"
            >
              Explore Collections
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
