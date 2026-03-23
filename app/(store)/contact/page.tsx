export const metadata = {
  title: "Contact",
  description: "Get in touch with Semilia. Reach us on Instagram @semilia.tgf, WhatsApp, or email tailorgirlfashion@gmail.com.",
};

export default function ContactPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Get In Touch
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Contact Us
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
      </div>

      <div className="space-y-6 font-sans text-secondary/70">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-secondary/40 mb-1">Email</p>
          <a href="mailto:hello@semilia.com" className="text-base text-secondary hover:text-primary transition-colors">
            hello@semilia.com
          </a>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-secondary/40 mb-1">Response Time</p>
          <p className="text-base">We aim to respond to all enquiries within 24–48 hours.</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-secondary/40 mb-1">Hours</p>
          <p className="text-base">Monday – Friday, 9am – 6pm WAT</p>
        </div>
      </div>
    </div>
  );
}
