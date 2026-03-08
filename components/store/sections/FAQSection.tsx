"use client";
import { useState } from "react";
import { Plus, Minus } from "lucide-react";

const FAQS = [
  {
    q: "Do you ship nationwide across Nigeria?",
    a: "Yes — we deliver to all states in Nigeria. Lagos and Abuja orders typically arrive within 2–3 business days. Other states take 3–5 business days depending on your location.",
  },
  {
    q: "Can I return or exchange an item?",
    a: "We accept returns and exchanges within 7 days of delivery, provided the item is unworn, unwashed, and in its original packaging. Custom and sale items are final sale. Reach out to us via WhatsApp or email to initiate a return.",
  },
  {
    q: "How do I know my size?",
    a: "Each product page includes a detailed size guide with measurements in inches and centimetres. If you're between sizes or unsure, we recommend sizing up — or contact us directly and we'll help you find the perfect fit.",
  },
  {
    q: "Do you offer custom or bespoke orders?",
    a: "Yes, we do. Bespoke orders are available for special occasions — weddings, introductions, birthday shoots, and more. Lead time is typically 2–3 weeks. Send us a message via the Contact page to get started.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept bank transfers, card payments (Visa & Mastercard), and payments via Paystack. All transactions are secured and encrypted.",
  },
  {
    q: "How do I care for my Semilia pieces?",
    a: "Most of our pieces are hand-wash or dry-clean only, especially Adire and handcrafted items. Specific care instructions are included on the label of every garment. When in doubt, cold hand-wash and lay flat to dry.",
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-secondary/10">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-6 py-5 text-left group"
      >
        <span className="font-sans text-sm font-medium text-secondary group-hover:text-primary transition-colors leading-snug">
          {q}
        </span>
        <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-primary">
          {open ? <Minus size={14} /> : <Plus size={14} />}
        </span>
      </button>

      <div
        className="overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? "300px" : "0px" }}
      >
        <p className="font-sans text-sm text-secondary/60 leading-relaxed pb-5 pr-10">
          {a}
        </p>
      </div>
    </div>
  );
}

export default function FAQSection() {
  return (
    <section className="py-20 px-4 lg:px-10 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">

          {/* Left: heading */}
          <div className="lg:w-[36%] flex-shrink-0">
            <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-3">
              Got Questions?
            </p>
            <h2 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight mb-5">
              Frequently<br />
              <span className="italic text-primary">Asked.</span>
            </h2>
            <p className="font-sans text-sm text-secondary/50 leading-relaxed max-w-xs">
              Can't find your answer here? Reach us directly on WhatsApp or send an email — we typically respond within a few hours.
            </p>
          </div>

          {/* Right: accordion */}
          <div className="flex-1 border-t border-secondary/10">
            {FAQS.map((faq) => (
              <FAQItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
