export const metadata = {
  title: "Terms of Service",
  description: "Semilia terms and conditions governing use of the website and purchases.",
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">Legal</p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">Terms of Service</h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-xs text-secondary/40">Last updated: April 2026</p>
      </div>

      <div className="space-y-8 font-sans text-secondary/70 text-sm leading-relaxed">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Acceptance of Terms</h2>
          <p>
            By accessing or using the Semilia website or services, you agree to be bound by these Terms of Service. If you do not agree, please do not use our site. You must be at least 18 years old or have the consent of a parent or guardian to make a purchase.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Orders and Payments</h2>
          <p>
            We accept orders from customers worldwide. Prices are displayed in your selected currency and may vary based on your location. We reserve the right to refuse or cancel any order at our discretion. Payment is processed securely via trusted payment providers (such as Paystack and others). You are responsible for providing accurate and complete information for your order.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Shipping and Delivery</h2>
          <p>
            We offer domestic and international shipping. Delivery times and costs vary by destination and shipping method. We are not responsible for delays caused by customs, carriers, or events outside our control. International customers are responsible for any customs duties or taxes.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Returns and Exchanges</h2>
          <p>
            Please review our Returns Policy for details on eligibility, timeframes, and procedures. Items must be returned in original condition. Some items may be non-returnable for hygiene or other reasons.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Product Descriptions</h2>
          <p>
            We make every effort to display product colors, images, and details accurately. Minor variations may occur due to monitor settings or photography. All product descriptions and prices are subject to change without notice.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">User Conduct</h2>
          <p>
            You agree not to use our site for any unlawful purpose or to violate the rights of others. You may not attempt to gain unauthorized access to our systems or interfere with the operation of our website.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Intellectual Property</h2>
          <p>
            All content on this site, including images, text, logos, and brand assets, is the property of Semilia or its licensors and may not be reproduced, distributed, or used without written permission.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, Semilia is not liable for any indirect, incidental, or consequential damages arising from your use of our site or products. Our total liability for any claim is limited to the amount you paid for the product or service.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Dispute Resolution</h2>
          <p>
            Any disputes arising from your use of our site or purchases will be resolved through good faith negotiations. If unresolved, disputes may be submitted to mediation or arbitration, subject to applicable law.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Governing Law</h2>
          <p>
            These terms are governed by the laws of Nigeria, without regard to conflict of law principles. International customers may have additional rights under their local laws.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Changes to Terms</h2>
          <p>
            We may update these terms from time to time. Continued use of our site constitutes acceptance of the updated terms. The latest version will always be available on this page.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Contact</h2>
          <p>
            For questions about these terms, email us at <a href="mailto:tailorgirlfashion@gmail.com" className="underline">tailorgirlfashion@gmail.com</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
