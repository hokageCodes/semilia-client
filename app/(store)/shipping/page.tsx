export const metadata = {
  title: "Shipping",
  description: "Semilia delivery options — Lagos Mainland, Lagos Island, nationwide delivery across Nigeria, and international shipping.",
};

export default function ShippingPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Delivery
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Shipping Information
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
      </div>

      <div className="space-y-8 font-sans text-secondary/70">
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Lagos Delivery</h2>
          <p className="text-sm leading-relaxed">Standard delivery within Lagos takes 2–3 business days. Same-day delivery may be available for select locations — contact us to confirm.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Nationwide Delivery</h2>
          <p className="text-sm leading-relaxed">Deliveries outside Lagos typically take 3–7 business days depending on the destination state and courier availability.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Shipping Costs</h2>
          <p className="text-sm leading-relaxed">Shipping fees are calculated at checkout based on your delivery location and order size.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">Order Tracking</h2>
          <p className="text-sm leading-relaxed">You will receive a tracking number via email once your order is dispatched. You can also track your order from your account dashboard.</p>
        </div>
        <div>
          <h2 className="text-[10px] uppercase tracking-widest text-secondary/40 mb-3">International Shipping</h2>
          <p className="text-sm leading-relaxed">We currently ship within Nigeria only. International shipping is coming soon.</p>
        </div>
      </div>
    </div>
  );
}
