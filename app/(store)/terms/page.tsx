export const metadata = {
  title: "Terms of Service",
  description: "Semilia terms and conditions governing use of the website and purchases.",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Legal
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Terms of Service
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-xs text-secondary/40">Last updated: March 2026</p>
      </div>

      <div className="space-y-8 font-sans text-secondary/70 text-sm leading-relaxed">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Use of Our Website</h2>
          <p>By accessing or using the Semilia website, you agree to be bound by these terms. You must be at least 18 years old to make a purchase.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Orders & Payments</h2>
          <p>All prices are listed in Nigerian Naira (₦). We reserve the right to refuse or cancel any order at our discretion. Payment is processed securely via Paystack.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Product Descriptions</h2>
          <p>We make every effort to display product colours and details accurately. Minor variations may occur due to monitor settings or photography conditions.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Intellectual Property</h2>
          <p>All content on this site — including images, text, and brand assets — is the property of Semilia and may not be reproduced without written permission.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Changes to Terms</h2>
          <p>We may update these terms from time to time. Continued use of our site constitutes acceptance of the updated terms.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Contact</h2>
          <p>For questions about these terms, email us at tailorgirlfashion@gmail.com.</p>
        </div>
      </div>
    </div>
  );
}
