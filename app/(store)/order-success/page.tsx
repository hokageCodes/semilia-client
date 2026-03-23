"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Package, ArrowRight, Download } from "lucide-react";
import { useCart } from "../../../lib/CartContext";
import { fetchMyOrderById, type Order } from "../../../lib/api/orders";

// ── Receipt component (visible on screen + printed) ───────────────────────────
function Receipt({ order, reference }: { order: Order; reference: string | null }) {
  const date = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = order.shippingFee ?? 0;
  const discount = order.discount ?? 0;
  const addr = order.shippingAddress;

  return (
    <div className="font-sans bg-white text-secondary w-full">

      {/* Header */}
      <div className="text-center pb-8 border-b border-secondary/10">
        <p className="font-serif text-4xl text-secondary mb-1">Semilia</p>
        <p className="text-[10px] uppercase tracking-[0.4em] text-secondary/30 mb-6">by Tailorgirl Fashion</p>
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary mb-1">Order Receipt</p>
        <p className="text-xs text-secondary/40">{date}</p>
      </div>

      {/* Reference */}
      <div className="py-6 border-b border-secondary/10 flex justify-between items-center gap-4">
        <div>
          <p className="text-[9px] uppercase tracking-widest text-secondary/30 mb-1">Order ID</p>
          <p className="text-xs font-medium text-secondary font-mono">{order._id}</p>
        </div>
        {reference && (
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-widest text-secondary/30 mb-1">Payment Ref</p>
            <p className="text-xs font-medium text-secondary font-mono">{reference}</p>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="py-6 border-b border-secondary/10">
        <p className="text-[9px] uppercase tracking-widest text-secondary/30 mb-4">Items</p>
        <div className="space-y-4">
          {order.items.map((item, i) => {
            const name = item.productSnapshot?.name ?? "Product";
            const variantLabel = item.variant
              ? Object.values(item.variant).filter(Boolean).join(" · ")
              : null;
            return (
              <div key={i} className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-secondary leading-snug">{name}</p>
                  {variantLabel && (
                    <p className="text-[10px] text-secondary/40 mt-0.5">{variantLabel}</p>
                  )}
                  <p className="text-[10px] text-secondary/40 mt-0.5">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium text-secondary flex-shrink-0">
                  ₦{(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Totals */}
      <div className="py-6 border-b border-secondary/10 space-y-2.5">
        <div className="flex justify-between text-xs text-secondary/60">
          <span>Subtotal</span>
          <span>₦{subtotal.toLocaleString()}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-xs text-primary">
            <span>Discount</span>
            <span>−₦{discount.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between text-xs text-secondary/60">
          <span>Shipping</span>
          <span>
            {order.shippingFeePending
              ? "To be confirmed"
              : shipping === 0 ? "—" : `₦${shipping.toLocaleString()}`}
          </span>
        </div>
        <div className="flex justify-between text-sm font-semibold text-secondary pt-2 border-t border-secondary/8">
          <span>Total</span>
          <span>₦{order.totalPrice.toLocaleString()}</span>
        </div>
      </div>

      {/* Shipping address */}
      {addr && (
        <div className="py-6 border-b border-secondary/10">
          <p className="text-[9px] uppercase tracking-widest text-secondary/30 mb-3">Ship To</p>
          <div className="text-xs text-secondary/60 leading-relaxed space-y-0.5">
            {addr.fullName && <p className="text-secondary font-medium">{addr.fullName}</p>}
            {addr.phone && <p>{addr.phone}</p>}
            {addr.address && <p>{addr.address}</p>}
            {(addr.city || addr.state) && <p>{[addr.city, addr.state].filter(Boolean).join(", ")}</p>}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pt-8 text-center space-y-3">
        <p className="text-xs text-secondary/50 leading-relaxed">
          Thank you for your purchase. For exchanges, please contact us within 7 days of delivery.
        </p>
        <div className="flex justify-center gap-5 text-[10px] text-secondary/30 uppercase tracking-widest">
          <span>IG @semilia.tgf</span>
          <span>·</span>
          <span>tailorgirlfashion@gmail.com</span>
        </div>
        <p className="font-serif text-lg text-secondary/20 mt-4">Semilia</p>
      </div>

    </div>
  );
}

// ── Receipt modal ─────────────────────────────────────────────────────────────
function ReceiptModal({ order, reference, onClose }: {
  order: Order;
  reference: string | null;
  onClose: () => void;
}) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Safe: React escapes all user-controlled strings (address, note, name)
    // when rendering to the DOM, so innerHTML contains no raw unescaped markup.
    const content = receiptRef.current?.innerHTML;
    if (!content) return;
    const html = `<!DOCTYPE html>
<html>
  <head>
    <title>Semilia Receipt</title>
    <meta charset="utf-8" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #fff; color: #1a1a1a; padding: 48px; max-width: 560px; margin: 0 auto; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>${content}</body>
</html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    setTimeout(() => {
      win?.print();
      URL.revokeObjectURL(url);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-xl shadow-2xl flex flex-col max-h-[90vh]">

        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/50">Your Receipt</p>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-primary border border-primary/30 hover:border-primary hover:bg-primary/5 transition-colors px-3 py-1.5"
            >
              <Download size={11} />
              Download PDF
            </button>
            <button
              onClick={onClose}
              className="text-secondary/30 hover:text-secondary transition-colors font-sans text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Receipt content */}
        <div className="overflow-y-auto flex-1 px-8 py-8" ref={receiptRef}>
          <Receipt order={order} reference={reference} />
        </div>

      </div>
    </div>
  );
}

// ── Main success content ───────────────────────────────────────────────────────
function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const isInternational = searchParams.get("type") === "international";
  const urlOrderId = searchParams.get("orderId");

  const { items, updateQty } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Clear cart on mount
  useEffect(() => {
    if (items.length > 0) {
      items.forEach((item) => updateQty(item.id, 0, item.selectedOptions));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch the order
  useEffect(() => {
    const orderId = urlOrderId ?? localStorage.getItem("pending_order_id");
    if (!orderId) return;
    fetchMyOrderById(orderId)
      .then(setOrder)
      .catch(() => {})
      .finally(() => localStorage.removeItem("pending_order_id"));
  }, [urlOrderId]);

  const nextSteps = isInternational
    ? [
        "Your order has been received and is pending shipping fee confirmation.",
        "Our team will reach out to you with a custom shipping quote.",
        "Once you confirm the quote, we'll dispatch your items.",
      ]
    : [
        "You'll receive an order confirmation shortly.",
        "Our team will prepare and dispatch your items.",
        "You'll be notified once your order ships.",
      ];

  return (
    <>
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full text-center">

          {/* Icon */}
          <div className="flex justify-center mb-7">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <CheckCircle size={30} className="text-primary" />
            </div>
          </div>

          {/* Heading */}
          <p className="font-sans text-[10px] uppercase tracking-[0.35em] text-primary mb-3">
            {isInternational ? "Order Received" : "Order Confirmed"}
          </p>
          <h1 className="font-serif text-4xl text-secondary leading-tight mb-4">
            Hey friend!<br />Order confirmed.
          </h1>
          <p className="font-sans text-sm text-secondary/55 leading-relaxed mb-2">
            {isInternational
              ? "Your international order has been placed. Our team will reach out to you shortly with a custom shipping quote."
              : "Thank you for your purchase. Your order is being processed and will be on its way to you soon!"}
          </p>
          {reference && (
            <p className="font-sans text-xs text-muted-foreground mb-6">
              Payment ref:{" "}
              <span className="font-semibold text-secondary font-mono">{reference}</span>
            </p>
          )}

          <div className="h-px bg-border mb-6" />

          {/* What happens next */}
          <div className="bg-muted/40 rounded-xl p-5 mb-6 text-left">
            <p className="font-sans text-[10px] uppercase tracking-widest text-muted-foreground mb-3">What happens next</p>
            <ul className="space-y-2.5">
              {nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="font-sans text-xs text-secondary/70">{step}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Download receipt — only when order data is loaded */}
          {order && (
            <button
              onClick={() => setShowReceipt(true)}
              className="flex items-center justify-center gap-2 w-full py-3 border border-primary/30 text-primary font-sans text-[10px] uppercase tracking-widest hover:bg-primary/5 hover:border-primary transition-colors rounded-sm mb-3"
            >
              <Download size={13} />
              Download Receipt
            </button>
          )}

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

      {showReceipt && order && (
        <ReceiptModal
          order={order}
          reference={reference}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </>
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
