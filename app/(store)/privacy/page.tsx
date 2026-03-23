export const metadata = {
  title: "Privacy Policy",
  description: "How Semilia collects, uses, and protects your personal information.",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Legal
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Privacy Policy
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-xs text-secondary/40">Last updated: March 2026</p>
      </div>

      <div className="space-y-8 font-sans text-secondary/70 text-sm leading-relaxed">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Information We Collect</h2>
          <p>We collect information you provide when you create an account, place an order, or contact us. This includes your name, email address, shipping address, and payment information (processed securely by Paystack).</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">How We Use Your Information</h2>
          <p>We use your information to process orders, send order updates, improve our services, and communicate with you about promotions (where you have opted in).</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Data Sharing</h2>
          <p>We do not sell your personal information. We share data only with service providers necessary to operate our business (e.g. delivery partners, payment processors).</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Your Rights</h2>
          <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us at tailorgirlfashion@gmail.com.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Contact</h2>
          <p>For privacy-related queries, contact us at tailorgirlfashion@gmail.com.</p>
        </div>
      </div>
    </div>
  );
}
