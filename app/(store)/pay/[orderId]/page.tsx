"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "../../../../lib/CartContext";
import { Loader2, Package, ShieldCheck, AlertCircle } from "lucide-react";
import { trackOrderById, payExistingOrder, type Order } from "../../../../lib/api/orders";
import { openPaystackModal } from "../../../../lib/paystackModal";
import { useCurrency } from "../../../../lib/CurrencyContext";
import { toastError } from "../../../../lib/toast";

export default function PayOrderPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId;
  const router = useRouter();
  const { formatPrice } = useCurrency();
  const { clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loadError, setLoadError] = useState("");
  const [email, setEmail] = useState("");
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    trackOrderById(orderId)
      .then(setOrder)
      .catch((err) => {
        const msg = (err as any)?.response?.data?.message || "Order not found. Please check your link and try again.";
        setLoadError(msg);
      });
  }, [orderId]);

  async function handlePay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!order || !email.trim()) return;
    setPaying(true);
    try {
      const paymentRes = await payExistingOrder(order._id, email.trim());
      await openPaystackModal({
        key: process.env.NEXT_PUBLIC_PAYSTACK_KEY!,
        email: email.trim(),
        amount: Number(order.totalPrice), // pass naira, not kobo
        reference: paymentRes.reference,
        onSuccess: () => {
          clearCart();
          router.push(`/order-success?reference=${paymentRes.reference}&orderId=${order._id}`);
        },
        onClose: () => {
          setPaying(false);
        },
      });
    } catch (err) {
      toastError(err, "Payment could not be initiated. Please try again.");
      setPaying(false);
    }
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <AlertCircle size={40} className="text-red-400 mx-auto mb-4" />
        <p className="font-sans text-sm text-secondary/60">{loadError}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 flex justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  if (order.paymentStatus === "paid") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShieldCheck size={40} className="text-emerald-500 mx-auto mb-4" />
        <h2 className="font-serif text-2xl text-secondary mb-2">Already Paid</h2>
        <p className="font-sans text-sm text-secondary/50">This order has been paid. Thank you!</p>
      </div>
    );
  }

  if (order.shippingFeePending) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <AlertCircle size={40} className="text-amber-400 mx-auto mb-4" />
        <h2 className="font-serif text-2xl text-secondary mb-2">Fee Not Confirmed Yet</h2>
        <p className="font-sans text-sm text-secondary/50 max-w-xs mx-auto">
          Our team is calculating your international shipping fee. You'll receive an email with a payment link once it's confirmed.
        </p>
      </div>
    );
  }

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
      <div className="mb-8">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">Complete Your Order</p>
        <h1 className="font-serif text-3xl text-secondary leading-tight">Pay Now</h1>
        <p className="font-sans text-xs text-secondary/40 mt-1 font-mono">Order #{order._id.slice(-10).toUpperCase()}</p>
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-5 mb-4">
        <h3 className="font-sans text-[10px] font-bold uppercase tracking-widest text-secondary/40 mb-4">
          Items ({order.items.length})
        </h3>
        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="w-12 h-14 flex-shrink-0 rounded bg-muted border border-border overflow-hidden">
                {item.productSnapshot?.mainImage ? (
                  <img src={item.productSnapshot.mainImage} alt={item.productSnapshot.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package size={14} className="text-secondary/20" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-sans text-sm text-secondary font-medium leading-snug truncate">{item.productSnapshot?.name ?? "Product"}</p>
                {item.variant && Object.keys(item.variant).length > 0 && (
                  <p className="font-sans text-[10px] text-secondary/40">{Object.values(item.variant).join(" · ")}</p>
                )}
                <p className="font-sans text-[10px] text-secondary/40">Qty: {item.quantity}</p>
              </div>
              <p className="font-sans text-sm font-semibold text-secondary flex-shrink-0">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-xl border border-border shadow-sm p-5 mb-6">
        <div className="space-y-2">
          <div className="flex justify-between font-sans text-xs text-secondary/60">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          {(order.discount ?? 0) > 0 && (
            <div className="flex justify-between font-sans text-xs text-emerald-600">
              <span>Discount</span>
              <span>−{formatPrice(order.discount!)}</span>
            </div>
          )}
          <div className="flex justify-between font-sans text-xs text-secondary/60">
            <span>International Shipping</span>
            <span>{formatPrice(order.shippingFee ?? 0)}</span>
          </div>
          <div className="flex justify-between font-sans text-sm font-bold text-secondary pt-2 border-t border-border">
            <span>Total Due</span>
            <span>{formatPrice(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Email + Pay */}
      <form onSubmit={handlePay} className="space-y-4">
        <div>
          <label className="block font-sans text-[10px] font-semibold uppercase tracking-widest text-secondary/50 mb-2">
            Confirm your email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full h-11 px-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-secondary/30 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
          />
          <p className="font-sans text-[10px] text-secondary/40 mt-1.5">
            Must match the email used when placing this order.
          </p>
        </div>

        <button
          type="submit"
          disabled={paying || !email.trim()}
          className="w-full h-12 rounded-md bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {paying ? (
            <><Loader2 size={15} className="animate-spin" /> Processing…</>
          ) : (
            <>Pay {formatPrice(order.totalPrice)}</>
          )}
        </button>
      </form>
    </div>
  );
}
