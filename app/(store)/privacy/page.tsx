export const metadata = {
  title: "Privacy Policy",
  description: "How Semilia collects, uses, and protects your personal information.",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">Legal</p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">Privacy Policy</h1>
        <div className="h-px w-16 bg-primary/40 mb-4" />
        <p className="font-sans text-xs text-secondary/40">Last updated: April 2026</p>
      </div>

      <div className="space-y-8 font-sans text-secondary/70 text-sm leading-relaxed">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Information We Collect</h2>
          <p>
            We collect information you provide when you create an account, place an order, subscribe to our newsletter, or contact us. This includes your name, email address, shipping and billing addresses, phone number, and payment information (processed securely by trusted payment providers such as Paystack and others). We may also collect information about your device, browser, and usage of our website through cookies and analytics tools.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul className="list-disc pl-5 mt-2">
            <li>Process and fulfill your orders, including international orders and multiple currencies</li>
            <li>Send order updates and transactional emails</li>
            <li>Provide customer support</li>
            <li>Improve and personalize your shopping experience</li>
            <li>Communicate with you about promotions, offers, and updates (if you opt in)</li>
            <li>Comply with legal obligations</li>
          </ul>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Cookies and Analytics</h2>
          <p>
            We use cookies and similar technologies to enable essential site functionality, remember your preferences, and analyze site traffic. We may use third-party analytics services (such as Google Analytics) to understand how visitors use our site. You can manage cookie preferences in your browser settings.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Data Sharing</h2>
          <p>
            We do not sell your personal information. We share data only with trusted service providers necessary to operate our business (such as delivery partners, payment processors, analytics providers, and technical support). These partners are required to protect your information and use it only for the services they provide to us.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">International Orders and Currencies</h2>
          <p>
            Our store supports multiple currencies and international shipping. Your information may be processed in countries outside your own, including where our service providers are located. We take steps to ensure your data is protected regardless of where it is processed.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Security</h2>
          <p>
            We implement reasonable security measures to protect your personal information from unauthorized access, disclosure, or loss. However, no method of transmission over the Internet or electronic storage is completely secure.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Children's Privacy</h2>
          <p>
            Our services are not directed to children under 16. We do not knowingly collect personal information from children. If you believe a child has provided us with personal data, please contact us and we will take steps to remove such information.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal data at any time by contacting us at <a href="mailto:tailorgirlfashion@gmail.com" className="underline">tailorgirlfashion@gmail.com</a>. You may also unsubscribe from marketing emails at any time using the link provided in those emails.
          </p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Contact</h2>
          <p>
            For privacy-related queries, contact us at <a href="mailto:tailorgirlfashion@gmail.com" className="underline">tailorgirlfashion@gmail.com</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
