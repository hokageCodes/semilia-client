"use client";
import { useState } from "react";
import Link from "next/link";
import { Package, Loader2, Search, ArrowRight, ChevronRight, Hash, Download } from "lucide-react";
import { trackOrderById, type Order } from "../../../lib/api/orders";
import { toastError } from "../../../lib/toast";
import { useCurrency } from "../../../lib/CurrencyContext";
import { ReceiptModal } from "../../../components/receipt/ReceiptModal";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

const STATUS_LABEL: Record<string, string> = {
  pending: "Order Placed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "text-amber-600 bg-amber-50 border-amber-200",
  processing: "text-blue-600 bg-blue-50 border-blue-200",
  shipped: "text-purple-600 bg-purple-50 border-purple-200",
  delivered: "text-emerald-600 bg-emerald-50 border-emerald-200",
  cancelled: "text-red-600 bg-red-50 border-red-200",
};

const PAYMENT_COLOR: Record<string, string> = {
  paid: "text-emerald-600 bg-emerald-50 border-emerald-200",
  pending: "text-amber-600 bg-amber-50 border-amber-200",
  failed: "text-red-600 bg-red-50 border-red-200",
  refunded: "text-secondary bg-muted border-border",
};

function ProgressBar({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 mt-4">
        <div className="h-1.5 flex-1 rounded-full bg-red-200" />
        <span className="text-[10px] font-sans font-bold uppercase tracking-widest text-red-500">Cancelled</span>
      </div>
    );
  }
  const currentIdx = STATUS_STEPS.indexOf(status as any);
  return (
    <div className="mt-4">
      <div className="flex items-center gap-0">
        {STATUS_STEPS.map((step, i) => {
          const done = i <= currentIdx;
          const isLast = i === STATUS_STEPS.length - 1;
          return (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                done ? "bg-primary border-primary" : "bg-white border-border"
              }`}>
                {done && <span className="text-secondary text-[9px] font-bold">✓</span>}
              </div>
              {!isLast && (
                <div className={`flex-1 h-1 mx-1 rounded-full ${done && i < currentIdx ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-2">
        {STATUS_STEPS.map((step) => (
          <p key={step} className="text-[9px] font-sans uppercase tracking-widest text-secondary/50 text-center" style={{ width: "25%" }}>
            {STATUS_LABEL[step]}
          </p>
        ))}
      </div>
    </div>
  );
}

function OrderResult({ order }: { order: Order }) {
  const { formatPrice } = useCurrency();
  const [showReceipt, setShowReceipt] = useState(false);
  const canDownloadReceipt = order.orderStatus === "delivered" && order.paymentStatus === "paid";

  const date = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "—";

  return (
    <div className="space-y-4 mt-8">
      {/* Header card */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/40 mb-1">Order Number</p>
            <p className="font-sans text-xs font-mono font-bold text-secondary break-all">{order.orderNumber}</p>
            <span className="text-[10px] text-secondary/30">(Use this number for tracking and support)</span>
            <p className="font-sans text-xs text-secondary/40 mt-0.5">{date}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold font-sans border capitalize ${STATUS_COLOR[order.orderStatus]}`}>
              {STATUS_LABEL[order.orderStatus]}
            </span>
            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold font-sans border capitalize ${PAYMENT_COLOR[order.paymentStatus]}`}>
              {order.paymentStatus}
            </span>
          </div>
        </div>
        <ProgressBar status={order.orderStatus} />
        {order.trackingNumber && (
          <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
            <Hash size={13} className="text-purple-500 flex-shrink-0" />
            <div>
              <p className="text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/40">Tracking Number</p>
              <p className="font-sans text-sm font-semibold text-secondary font-mono">{order.trackingNumber}</p>
            </div>
          </div>
        )}
      </div>

      {/* Items */}
      {order.items && order.items.length > 0 && (
        <div className="bg-white rounded-xl border border-border shadow-sm p-6">
          <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-secondary/50 mb-4">
            Items ({order.items.length})
          </h3>
          <div className="space-y-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-14 h-16 flex-shrink-0 rounded-md overflow-hidden bg-muted border border-border">
                  {item.productSnapshot?.mainImage ? (
                    <img src={item.productSnapshot.mainImage} alt={item.productSnapshot.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={16} className="text-secondary/20" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-sans text-sm text-secondary font-medium leading-snug">{item.productSnapshot?.name ?? "Product"}</p>
                  {item.variant && Object.keys(item.variant).length > 0 && (
                    <p className="font-sans text-[10px] text-secondary/40 mt-0.5">{Object.values(item.variant).join(" · ")}</p>
                  )}
                  <p className="font-sans text-xs text-secondary/50 mt-1">Qty: {item.quantity}</p>
                </div>
                <p className="font-sans text-sm font-semibold text-secondary flex-shrink-0">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-5">
        <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-secondary/50 mb-3">Order Summary</h3>
        <div className="space-y-2">
          <div className="flex justify-between font-sans text-xs text-secondary/70">
            <span>Subtotal</span>
            <span>{formatPrice(order.totalPrice - (order.shippingFee ?? 0) + (order.discount ?? 0))}</span>
          </div>
          {(order.discount ?? 0) > 0 && (
            <div className="flex justify-between font-sans text-xs text-emerald-600">
              <span>Discount</span>
              <span>−{formatPrice(order.discount!)}</span>
            </div>
          )}
          <div className="flex justify-between font-sans text-xs text-secondary/70">
            <span>Shipping</span>
            <span>{order.shippingFeePending ? "TBD" : formatPrice(order.shippingFee ?? 0)}</span>
          </div>
          <div className="flex justify-between font-sans text-sm font-bold text-secondary pt-2 border-t border-border">
            <span>Total</span>
            <span>{formatPrice(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Receipt download — only when delivered + paid */}
      {canDownloadReceipt && (
        <button
          onClick={() => setShowReceipt(true)}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl border border-primary/30 bg-primary/5 font-sans text-[11px] font-bold uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors"
        >
          <Download size={13} />
          Download Receipt
        </button>
      )}

      <div className="flex justify-center pt-2">
        <Link href="/contact" className="flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors">
          Need help with this order? <ArrowRight size={11} />
        </Link>
      </div>

      {showReceipt && (
        <ReceiptModal
          order={order}
          reference={null}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  async function handleTrack(e: { preventDefault(): void }) {
    e.preventDefault();
    const id = input.trim();
    if (!id) return;
    setLoading(true);
    setOrder(null);
    try {
      const result = await trackOrderById(id);
      setOrder(result);
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      toastError(msg === "Order not found" ? "No order found with that ID. Please check and try again." : err);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setOrder(null);
    setInput("");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="mb-8">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">Order Status</p>
        <h1 className="font-serif text-3xl lg:text-4xl text-secondary leading-tight">Track Your Order</h1>
        <p className="font-sans text-sm text-secondary/50 mt-2">Enter your order ID to see real-time status updates.</p>
      </div>

      {/* Search form */}
      <form onSubmit={handleTrack} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary/30" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter your order ID…"
            className="w-full h-11 pl-9 pr-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-secondary/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="h-11 px-5 rounded-md bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <><ChevronRight size={14} /> Track</>}
        </button>
      </form>

      {/* Result */}
      {order && (
        <>
          <OrderResult order={order} />
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleReset}
              className="text-[11px] font-sans text-secondary/40 hover:text-secondary underline transition-colors"
            >
              Track another order
            </button>
          </div>
        </>
      )}
    </div>
  );
}
