export const metadata = {
  title: "Returns & Exchanges",
  description: "Semilia exchange and refund policy. Items can be exchanged within 7 days of delivery — unworn, with tags attached.",
};

const SECTIONS = [
  {
    label: "Exchanges",
    items: [
      "Items that have been received can be exchanged within 7 days from the date of delivery.",
      "Items must be unworn, unwashed, and in their original condition with tags attached.",
      "Exchanges can only be made for another size, colour, or product of equal value (based on availability).",
    ],
  },
  {
    label: "Refunds",
    items: [
      "If we are unable to provide a suitable exchange or remedy, a full refund will be issued back to your preferred payment method.",
      "Refunds will be processed within 5–10 business days.",
    ],
  },
  {
    label: "What Is Not Acceptable",
    items: [
      "Items that have been worn/used, washed, torn, mishandled or altered.",
      "Items without their original tags and packaging.",
    ],
  },
];

export default function ReturnsPage() {
  return (
    <div className="bg-background min-h-[80vh]">

      {/* Page hero */}
      <div className="max-w-3xl mx-auto px-6 lg:px-10 pt-20 pb-14">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.38em] text-primary mb-4">
          Policy
        </p>
        <h1 className="font-serif text-5xl lg:text-6xl text-secondary leading-[1.05] mb-5">
          Returns &<br />Exchanges
        </h1>
        <p className="font-sans text-sm text-secondary/50 leading-relaxed max-w-md">
          We want you to love every piece. If something isn&apos;t right, here&apos;s how we make it right.
        </p>
        <div className="mt-8 h-px bg-secondary/10" />
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 lg:px-10 pb-24 space-y-0">
        {SECTIONS.map((section, i) => (
          <div key={section.label}>
            <div className="py-12">
              {/* Section number + label */}
              <div className="flex items-center gap-4 mb-8">
                <span className="font-serif font-black tabular-nums text-primary leading-none" style={{ fontSize: "2rem" }}>
                  0{i + 1}
                </span>
                <div className="h-px flex-1 bg-secondary/8" />
                <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.3em] text-secondary/50">
                  {section.label}
                </h2>
              </div>

              {/* Items */}
              <ul className="space-y-5">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-5 items-start">
                    <span className="text-primary font-sans text-base leading-none flex-shrink-0 mt-0.5">
                      *
                    </span>
                    <p className="font-sans text-[15px] text-secondary/70 leading-relaxed">
                      {item}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {i < SECTIONS.length - 1 && (
              <div className="h-px bg-secondary/8" />
            )}
          </div>
        ))}
      </div>

      {/* Branding footer */}
      <div className="border-t border-secondary/8 py-12 text-center">
        <p className="font-serif text-3xl text-secondary mb-2">Semilia</p>
        <p className="font-sans text-[10px] uppercase tracking-[0.4em] text-secondary/25">
          by Tailorgirl Fashion
        </p>
      </div>

    </div>
  );
}
