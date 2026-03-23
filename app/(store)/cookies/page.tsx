export const metadata = { title: "Cookie Policy — Semilia" };

export default function CookiesPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Legal
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Cookie Policy
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-xs text-secondary/40">Last updated: March 2026</p>
      </div>

      <div className="space-y-8 font-sans text-secondary/70 text-sm leading-relaxed">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">What Are Cookies</h2>
          <p>Cookies are small text files placed on your device when you visit a website. They help us provide a better experience by remembering your preferences and session.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">How We Use Cookies</h2>
          <p>We use cookies to keep you signed in, remember your cart contents, and understand how visitors use our site so we can improve it.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Managing Cookies</h2>
          <p>You can disable cookies in your browser settings at any time. Note that some features of the site may not function correctly if cookies are disabled.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Contact</h2>
          <p>For questions about our use of cookies, email us at hello@semilia.com.</p>
        </div>
      </div>
    </div>
  );
}
