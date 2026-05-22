"use client";
import { useState, useEffect } from "react";
import { X, Loader2, MapPin, Package, Globe, Truck, Hash } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import Image from "next/image";
import { toast } from "react-toastify";
import { updateOrderStatus, type Order } from "../../lib/api/orders";

const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending:    "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  shipped:    "bg-purple-50 text-purple-700 border-purple-200",
  delivered:  "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled:  "bg-red-50 text-red-600 border-red-200",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  pending:  "bg-amber-50 text-amber-700 border-amber-200",
  paid:     "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed:   "bg-red-50 text-red-600 border-red-200",
  refunded: "bg-gray-100 text-gray-500 border-gray-200",
};

interface Props {
  order: Order | null;
  onClose: () => void;
  onUpdated: (updated: Order) => void;
}

export default function OrderViewDrawer({ order, onClose, onUpdated }: Props) {
  const [orderStatus, setOrderStatus] = useState<string>("");
  const [paymentStatus, setPaymentStatus] = useState<string>("");
  const [trackingInput, setTrackingInput] = useState("");
  const [shippingFeeInput, setShippingFeeInput] = useState("");
  const [confirmFee, setConfirmFee] = useState(false);

  // Sync local state whenever the order prop changes (e.g. after an update)
  useEffect(() => {
    if (order) {
      setOrderStatus(order.orderStatus);
      setPaymentStatus(order.paymentStatus);
      setTrackingInput(order.trackingNumber ?? "");
    }
  }, [order]);

  const hasStatusChanges =
    orderStatus !== order?.orderStatus ||
    paymentStatus !== order?.paymentStatus ||
    trackingInput.trim() !== (order?.trackingNumber ?? "");

  function applyUpdated(updated: Order) {
    setOrderStatus(updated.orderStatus);
    setPaymentStatus(updated.paymentStatus);
    setTrackingInput(updated.trackingNumber ?? "");
    onUpdated(updated);
  }

  const mutation = useMutation({
    mutationFn: () => {
      const payload: Parameters<typeof updateOrderStatus>[1] = { orderStatus, paymentStatus };
      // Only include trackingNumber when it has a value or is being cleared
      if (trackingInput.trim() || order?.trackingNumber) {
        payload.trackingNumber = trackingInput.trim();
      }
      return updateOrderStatus(order!._id, payload);
    },
    onSuccess: (updated) => {
      toast.success("Order updated");
      applyUpdated(updated);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Update failed");
    },
  });

  const shippingFeeMutation = useMutation({
    mutationFn: () =>
      updateOrderStatus(order!._id, { shippingFee: Math.round(parseFloat(shippingFeeInput)) }),
    onSuccess: (updated) => {
      toast.success("Shipping fee set");
      setShippingFeeInput("");
      applyUpdated(updated);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to set shipping fee");
    },
  });

  if (!order) return null;

  const shortOrderNumber = order.orderNumber;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-end sm:items-stretch">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <div className="relative z-10 flex h-[92dvh] w-full max-h-screen flex-col overflow-hidden bg-white shadow-luxury sm:h-screen sm:max-w-lg">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <div>
            <h2 className="font-heading text-xl font-bold text-secondary">Order {shortOrderNumber}</h2>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              {order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-NG", {
                    day: "numeric", month: "long", year: "numeric",
                  })
                : ""}
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-secondary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

          {/* Status controls */}
          <div className="bg-muted/40 rounded-xl border border-border p-4 space-y-4">
            <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest">
              Update Order
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold font-sans text-secondary">Order Status</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition capitalize"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s} className="capitalize">{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold font-sans text-secondary">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition capitalize"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s} className="capitalize">{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tracking number — always visible so admin can set/update it */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold font-sans text-secondary">
                Tracking Number <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <div className="relative">
                <Hash size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="e.g. DHL1234567890"
                  className="w-full h-9 pl-8 pr-3 rounded-md border border-border bg-white text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                />
              </div>
            </div>

            <button
              onClick={() => mutation.mutate()}
              disabled={!hasStatusChanges || mutation.status === "pending"}
              className="w-full py-2.5 rounded-md bg-primary text-secondary text-sm font-semibold font-sans hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {mutation.status === "pending" && <Loader2 size={13} className="animate-spin" />}
              Save Changes
            </button>
          </div>

          {/* Current badges */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${ORDER_STATUS_STYLES[order.orderStatus]}`}>
              {order.orderStatus}
            </span>
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${PAYMENT_STATUS_STYLES[order.paymentStatus]}`}>
              {order.paymentStatus}
            </span>
            {order.trackingNumber && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-purple-50 text-purple-700 border-purple-200 font-mono">
                <Hash size={10} />{order.trackingNumber}
              </span>
            )}
          </div>

          {/* Order items */}
          <div>
            <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-3">
              Items ({order.items.length})
            </h3>
            <div className="space-y-3">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted border border-border flex-shrink-0">
                    {item.productSnapshot?.mainImage ? (
                      <Image src={item.productSnapshot.mainImage} alt="" fill className="object-cover" sizes="48px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={16} className="text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold font-sans text-secondary truncate">
                      {item.productSnapshot?.name ?? "Product"}
                    </p>
                    {item.isPreorder && (
                      <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border bg-primary/10 text-primary border-primary/25">
                        Pre-order
                      </span>
                    )}
                    <p className="text-xs text-muted-foreground font-sans">
                      Qty {item.quantity} · ₦{item.price.toLocaleString()}
                    </p>
                    {item.variant && Object.keys(item.variant).length > 0 && (
                      <p className="text-[11px] text-muted-foreground font-sans mt-0.5">
                        {Object.entries(item.variant).map(([k, v]) => `${k}: ${v}`).join(", ")}
                      </p>
                    )}
                  </div>
                  <p className="text-sm font-semibold font-sans text-secondary flex-shrink-0">
                    ₦{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery info */}
          {order.deliveryMode && (
            <div>
              <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-3">
                Delivery
              </h3>
              <div className="flex items-center gap-2 mb-2">
                {order.deliveryMode === "international"
                  ? <Globe size={14} className="text-blue-500 flex-shrink-0" />
                  : <Truck size={14} className="text-muted-foreground flex-shrink-0" />}
                <span className="text-sm font-sans text-secondary capitalize">
                  {order.deliveryMode.replace(/_/g, " ")}
                </span>
                {order.shippingFeePending && (
                  <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-sans bg-amber-50 text-amber-700 border border-amber-200">
                    Fee pending
                  </span>
                )}
              </div>
              {order.shippingFee != null && order.shippingFee > 0 && (
                <p className="text-xs font-sans text-muted-foreground">
                  Shipping fee: <span className="font-semibold text-secondary">₦{order.shippingFee.toLocaleString()}</span>
                </p>
              )}

              {/* Set / update shipping fee for international orders */}
              {order.shippingFeePending && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-[10px] font-semibold font-sans text-amber-700 uppercase tracking-widest mb-1">
                    Set Shipping Fee
                  </p>
                  <p className="text-[11px] font-sans text-amber-700/70 mb-2">
                    Confirming will email the customer a payment link.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={shippingFeeInput}
                      onChange={(e) => setShippingFeeInput(e.target.value)}
                      placeholder="e.g. 25000"
                      className="flex-1 h-9 px-3 rounded-md border border-amber-300 bg-white text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-300 transition"
                    />
                    <button
                      onClick={() => setConfirmFee(true)}
                      disabled={!shippingFeeInput || isNaN(parseFloat(shippingFeeInput))}
                      className="px-3 h-9 rounded-md bg-amber-600 text-white text-xs font-semibold font-sans hover:bg-amber-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                    >
                      Review
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Totals */}
          <div className="border-t border-border pt-4 space-y-2">
            {(order.discount ?? 0) > 0 && (
              <div className="flex justify-between text-sm font-sans">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-emerald-600 font-semibold">−₦{order.discount!.toLocaleString()}</span>
              </div>
            )}
            {order.shippingFee != null && order.shippingFee > 0 && (
              <div className="flex justify-between text-sm font-sans">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-secondary">₦{order.shippingFee.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-sans font-semibold text-secondary">
              <span>Total</span>
              <span>₦{order.totalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Shipping address */}
          {order.shippingAddress && Object.values(order.shippingAddress).some(Boolean) && (
            <div>
              <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-3">
                Shipping Address
              </h3>
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="text-sm font-sans text-secondary leading-relaxed">
                  {order.shippingAddress.fullName && (
                    <p className="font-semibold">{order.shippingAddress.fullName}</p>
                  )}
                  {order.shippingAddress.phone && (
                    <p className="text-muted-foreground text-xs">{order.shippingAddress.phone}</p>
                  )}
                  <p>
                    {[
                      order.shippingAddress.address,
                      order.shippingAddress.city,
                      order.shippingAddress.state,
                      order.shippingAddress.country,
                      order.shippingAddress.zipCode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Order note */}
          {order.note && (
            <div>
              <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-2">
                Customer Note
              </h3>
              <p className="text-sm font-sans text-secondary bg-muted/40 rounded-lg p-3 border border-border">
                {order.note}
              </p>
            </div>
          )}

          {/* Order meta */}
          <div>
            <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-3">
              Details
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-sans">
                <span className="text-muted-foreground">Order Number</span>
                <span className="text-secondary font-mono text-xs">{order.orderNumber}</span>
              </div>
              {order.guestEmail && (
                <div className="flex justify-between text-sm font-sans">
                  <span className="text-muted-foreground">Guest Email</span>
                  <span className="text-secondary">{order.guestEmail}</span>
                </div>
              )}
              {order.createdAt && (
                <div className="flex justify-between text-sm font-sans">
                  <span className="text-muted-foreground">Placed</span>
                  <span className="text-secondary">
                    {new Date(order.createdAt).toLocaleString("en-NG", {
                      day: "numeric", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                </div>
              )}
              {order.updatedAt && order.updatedAt !== order.createdAt && (
                <div className="flex justify-between text-sm font-sans">
                  <span className="text-muted-foreground">Last updated</span>
                  <span className="text-secondary">
                    {new Date(order.updatedAt).toLocaleString("en-NG", {
                      day: "numeric", month: "short", year: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Shipping fee confirmation dialog */}
      {confirmFee && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setConfirmFee(false)} />
          <div className="relative z-10 bg-white rounded-xl shadow-luxury p-6 w-full max-w-sm mx-4">
            <h3 className="font-heading text-base font-bold text-secondary mb-1">Confirm Shipping Fee</h3>
            <p className="text-xs font-sans text-muted-foreground mb-4">
              This will save the fee and immediately send the customer an email with a payment link.
            </p>
            <div className="bg-muted/40 rounded-lg p-3 mb-5 space-y-1.5">
              <div className="flex justify-between text-sm font-sans">
                <span className="text-muted-foreground">Shipping fee</span>
                <span className="font-semibold text-secondary">
                  ₦{Math.round(parseFloat(shippingFeeInput)).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm font-sans border-t border-border pt-1.5 mt-1">
                <span className="font-semibold text-secondary">New total</span>
                <span className="font-bold text-secondary">
                  ₦{Math.round(order.totalPrice - (order.shippingFee ?? 0) + parseFloat(shippingFeeInput)).toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] font-sans text-muted-foreground pt-0.5">
                Email will be sent to: <span className="font-medium text-secondary">{order.guestEmail ?? "registered customer"}</span>
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmFee(false)}
                className="flex-1 py-2.5 rounded-md border border-border text-sm font-semibold font-sans text-secondary hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => { setConfirmFee(false); shippingFeeMutation.mutate(); }}
                disabled={shippingFeeMutation.status === "pending"}
                className="flex-1 py-2.5 rounded-md bg-amber-600 text-white text-sm font-semibold font-sans hover:bg-amber-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {shippingFeeMutation.status === "pending" && <Loader2 size={13} className="animate-spin" />}
                Confirm & Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
