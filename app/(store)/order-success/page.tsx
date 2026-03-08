"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Package, ArrowRight } from "lucide-react";
import { useCart } from "../../../lib/CartContext";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const { items, updateQty } = useCart();

  // Clear the cart once on mount
  useEffect(() => {
    if (items.length > 0) {
      items.forEach((item) => updateQty(item.id, 0, item.selectedOptions));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
            <CheckCircle size={40} className="text-green-500" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="font-serif text-3xl text-secondary mb-3">Order Confirmed</h1>
        <p className="font-sans text-sm text-secondary/60 leading-relaxed mb-2">
          Thank you for your purchase! Your order has been received and is being processed.
        </p>
        {reference && (
          <p className="font-sans text-xs text-muted-foreground mb-6">
            Payment reference:{" "}
            <span className="font-semibold text-secondary">{reference}</span>
          </p>
        )}

        {/* Divider */}
        <div className="h-px bg-border mb-6" />

        {/* What happens next */}
        <div className="bg-muted/40 rounded-xl p-5 mb-8 text-left">
          <p className="font-sans text-[10px] uppercase tracking-widest text-muted-foreground mb-3">What happens next</p>
          <ul className="space-y-2.5">
            {[
              "You'll receive an order confirmation shortly.",
              "Our team will prepare and dispatch your items.",
              "You'll be notified once your order ships.",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="font-sans text-xs text-secondary/70">{step}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/account/orders"
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-sm"
          >
            <Package size={13} />
            View Orders
          </Link>
          <Link
            href="/products"
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-secondary/20 text-secondary font-sans text-[10px] uppercase tracking-widest hover:bg-muted transition-colors rounded-sm"
          >
            Continue Shopping
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    }>
      <OrderSuccessContent />
    </Suspense>
  );
}
