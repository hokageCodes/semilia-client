export const metadata = { title: "Press — Semilia" };

export default function PressPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Media
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Press
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
      </div>

      <p className="font-sans text-sm text-secondary/70 leading-relaxed mb-6">
        For press enquiries, collaboration requests, or media assets, please reach out to our team directly.
        We are happy to provide lookbooks, high-resolution imagery, and brand information.
      </p>
      <div className="space-y-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-secondary/40 mb-1 font-sans">Press Enquiries</p>
          <a href="mailto:press@semilia.com" className="font-sans text-sm text-secondary hover:text-primary transition-colors">
            press@semilia.com
          </a>
        </div>
      </div>
    </div>
  );
}
