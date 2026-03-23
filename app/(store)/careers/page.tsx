export const metadata = { title: "Careers — Semilia" };

export default function CareersPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Join Us
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Careers
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
      </div>

      <p className="font-sans text-sm text-secondary/70 leading-relaxed mb-6">
        We are always looking for talented, passionate people to join the Semilia family. Whether you are a designer,
        stylist, photographer, or operational expert — if you believe in the power of African fashion, we want to hear from you.
      </p>
      <p className="font-sans text-sm text-secondary/70 leading-relaxed mb-10">
        We do not have any open positions listed at the moment, but we are always open to speculative applications.
        Send your CV and a short note to:
      </p>
      <a
        href="mailto:careers@semilia.com"
        className="font-sans text-base text-secondary hover:text-primary transition-colors"
      >
        careers@semilia.com
      </a>
    </div>
  );
}
