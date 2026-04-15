"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Package, ArrowRight, Download, Mail } from "lucide-react";
import { useCart } from "../../../lib/CartContext";
import { fetchMyOrderById, trackOrderById, type Order } from "../../../lib/api/orders";
import { verifyPayment } from "../../../lib/api/cart";
import { ReceiptModal } from "../../../components/receipt/ReceiptModal";

// ── Main success content ───────────────────────────────────────────────────────
function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams?.get("reference") ?? searchParams?.get("trxref");
  const isInternational = searchParams?.get("type") === "international";
  const urlOrderId = searchParams?.get("orderId");
  // guest email is passed in the URL for international guest orders so they can track
  const guestEmailParam = searchParams?.get("email");

  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Clear cart on mount
  useEffect(() => {
    clearCart();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Verify payment with the server immediately — marks the order as paid
  // without waiting for the webhook. Only runs for standard (non-international)
  // paid flows where Paystack returns a reference in the URL.
  useEffect(() => {
    if (!reference || isInternational) return;
    const orderId = urlOrderId ?? localStorage.getItem("pending_order_id");
    if (!orderId) return;
    verifyPayment(reference, orderId).catch(() => {
      // Webhook will catch it — non-fatal if this fails
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  // Fetch the order — try auth endpoint first, fall back to public track endpoint for guests
  useEffect(() => {
    const orderId = urlOrderId ?? localStorage.getItem("pending_order_id");
    if (!orderId) return;
    fetchMyOrderById(orderId)
      .then(setOrder)
      .catch(() => trackOrderById(orderId).then(setOrder).catch(() => {}))
      .finally(() => localStorage.removeItem("pending_order_id"));
  }, [urlOrderId]);

  const nextSteps = isInternational
    ? [
        "We've sent a confirmation email with your order details.",
        "Our team will calculate your shipping fee and email you a payment link.",
        "Complete payment via the link — your order ships once confirmed.",
      ]
    : [
        "You'll receive an order confirmation email shortly.",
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
              {isInternational
                ? <Mail size={28} className="text-primary" />
                : <CheckCircle size={30} className="text-primary" />}
            </div>
          </div>

          {/* Heading */}
          <p className="font-sans text-[10px] uppercase tracking-[0.35em] text-primary mb-3">
            {isInternational ? "Order Received" : "Order Confirmed"}
          </p>
          <h1 className="font-serif text-4xl text-secondary leading-tight mb-4">
            {isInternational ? <>Order placed —<br />check your email.</> : <>Hey friend!<br />Order confirmed.</>}
          </h1>
          {order?.orderNumber && (
            <p className="font-sans text-xs text-muted-foreground mb-2">
              <span className="font-semibold">Order ID:</span>{' '}
              <span className="font-mono">{order.orderNumber}</span>
            </p>
          )}
          <p className="font-sans text-sm text-secondary/55 leading-relaxed mb-2">
            {isInternational
              ? "Your international order is in. We've emailed you a confirmation and will send a payment link once shipping is calculated."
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

          {/* Download receipt — only for paid orders */}
          {order && order.paymentStatus === 'paid' && (
            <button
              onClick={() => setShowReceipt(true)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '12px 0',
                border: '1px solid #bfae9e', color: '#bfae9e', fontFamily: 'sans-serif', fontSize: 10, textTransform: 'uppercase',
                letterSpacing: 2, borderRadius: 4, marginBottom: 12, background: 'white', cursor: 'pointer', fontWeight: 600
              }}
            >
              <Download size={13} />
              Download Receipt
            </button>
          )}

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3">
            {isInternational && urlOrderId ? (
              <Link
                href={`/track-order`}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-sm"
              >
                <Package size={13} />
                Track Order
              </Link>
            ) : (
              <Link
                href="/account/orders"
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-sm"
              >
                <Package size={13} />
                View Orders
              </Link>
            )}
            <Link
              href="/products"
              className="flex-1 flex items-center justify-center gap-2 py-3 border border-secondary/20 text-secondary font-sans text-[10px] uppercase tracking-widest hover:bg-muted transition-colors rounded-sm"
            >
              Continue Shopping
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Order ID hint for guests to use track-order */}
          {isInternational && urlOrderId && guestEmailParam && (
            <p className="font-sans text-[10px] text-secondary/35 mt-4">
              Order ID: <span className="font-mono font-medium text-secondary/50">{urlOrderId}</span>
            </p>
          )}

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
