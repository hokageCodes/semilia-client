"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How long does delivery take?",
    a: "Standard delivery within Lagos takes 2–3 business days. Deliveries outside Lagos take 3–7 business days depending on location.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "Yes. We accept returns and exchanges within 14 days of delivery, provided the item is unworn, unwashed, and in its original packaging. Please contact us to initiate a return.",
  },
  {
    q: "How do I know my size?",
    a: "We recommend checking our Size Guide page for detailed measurements. If you are between sizes, we suggest sizing up.",
  },
  {
    q: "Is my payment information secure?",
    a: "Yes. All payments are processed securely via Paystack, a PCI-DSS compliant payment processor. We never store your card details.",
  },
  {
    q: "Do you ship internationally?",
    a: "Currently we ship within Nigeria. International shipping is coming soon.",
  },
  {
    q: "How do I track my order?",
    a: "Once your order is dispatched, you will receive a tracking number via email. You can also view your order status in your account dashboard.",
  },
];

export default function FAQsPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Help Centre
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Frequently Asked Questions
        </h1>
        <div className="h-px w-16 bg-primary/40" />
      </div>

      <div className="divide-y divide-secondary/10">
        {FAQS.map((faq, i) => (
          <div key={i}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between gap-4 py-5 text-left"
            >
              <span className="font-sans text-sm font-medium text-secondary">{faq.q}</span>
              <ChevronDown
                size={16}
                className={`text-secondary/40 flex-shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
              />
            </button>
            {open === i && (
              <p className="pb-5 font-sans text-sm text-secondary/60 leading-relaxed">{faq.a}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
