"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus, Minus, ShoppingBag, ArrowRight, Tag, Loader2, Package, X, User, UserPlus, Mail,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../../../lib/CartContext";
import { useStoreAuth } from "../../../lib/StoreAuthContext";
import { useCurrency } from "../../../lib/CurrencyContext";
import {
  syncCartToBackend, createOrder, guestCreateOrder, initializePayment,
  type ShippingAddress,
} from "../../../lib/api/cart";
import { openPaystackModal } from "../../../lib/paystackModal";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

const DELIVERY_OPTIONS = [
  { mode: "test_delivery",     label: "Test Delivery (₦5)",       description: "[TEST ONLY] ₦5 flat fee for payment testing",                      fee: 5,     international: false },
  { mode: "lagos_mainland",    label: "Lagos Mainland",           description: "Delivery within Lagos Mainland",                                   fee: 3500,  international: false },
  { mode: "lagos_island",      label: "Lagos Island",             description: "Delivery within Lagos Island",                                     fee: 4500,  international: false },
  { mode: "nationwide_pickup", label: "Nationwide Pickup",        description: "Pick up at a designated location near you",                        fee: 6500,  international: false },
  { mode: "nationwide_home",   label: "Nationwide Home Delivery", description: "Delivered to your doorstep anywhere in Nigeria",                   fee: 8500,  international: false },
  { mode: "international",     label: "International",            description: "Custom fee based on item weight — we'll contact you with a quote", fee: null,  international: true  },
] as const;

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: "", phone: "", address: "", city: "", state: "", country: "", zipCode: "",
};

const inputCls = "w-full h-11 px-4 rounded-none border-0 border-b border-secondary/15 bg-transparent text-sm font-sans text-secondary placeholder:text-secondary/25 focus:outline-none focus:border-primary transition";
const labelCls = "block text-[9px] font-sans font-semibold uppercase tracking-[0.25em] text-secondary/35 mb-1";

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQty, clearCart, subtotal, totalItems } = useCart();
  const { isLoggedIn, user } = useStoreAuth();
  const { formatPrice, currency } = useCurrency();

  const [address, setAddress]         = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [deliveryMode, setDeliveryMode] = useState<string>("");
  const [coupon, setCoupon]           = useState("");
  const [orderNote, setOrderNote]     = useState("");
  const [loading, setLoading]         = useState(false);
  const [showGate, setShowGate]       = useState(false);
  const [guestEmail, setGuestEmail]   = useState("");
  const [gateStep, setGateStep]       = useState<"choose" | "guest">("choose");

  const selectedDelivery = DELIVERY_OPTIONS.find((o) => o.mode === deliveryMode) ?? null;
  const shippingFee      = selectedDelivery?.international === false ? (selectedDelivery.fee ?? 0) : 0;
  const orderTotal       = subtotal + shippingFee;

  function setField(field: keyof ShippingAddress, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  const isInternational = selectedDelivery?.international === true;

  function validateAddress(): boolean {
    if (!deliveryMode)           { toast.error("Please select a delivery option"); return false; }
    if (!address.fullName.trim()){ toast.error("Full name is required");           return false; }
    if (!address.phone.trim())   { toast.error("Phone number is required");        return false; }
    if (!address.address.trim()) { toast.error("Street address is required");      return false; }
    if (!address.city.trim())    { toast.error("City is required");               return false; }
    if (isInternational) {
      if (!address.country?.trim()) { toast.error("Country is required for international orders"); return false; }
    } else {
      if (!address.state) { toast.error("Please select a state"); return false; }
    }
    return true;
  }

  async function proceedAsGuest() {
    if (!guestEmail.trim() || !guestEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!validateAddress()) return;
    setShowGate(false);
    setLoading(true);
    try {
      const order = await guestCreateOrder({
        guestEmail: guestEmail.trim().toLowerCase(),
        cartItems: items.map((i) => ({
          productId: i.id,
          quantity: i.qty,
          ...(i.selectedOptions ? { variant: i.selectedOptions } : {}),
        })),
        shippingAddress: address,
        deliveryMode,
        ...(coupon.trim() && { couponCode: coupon.trim().toUpperCase() }),
        ...(orderNote.trim() && { note: orderNote.trim() }),
      });
      if (isInternational) {
        clearCart();
        router.push(`/order-success?type=international&orderId=${order._id}&email=${encodeURIComponent(guestEmail.trim())}`);
        return;
      }
      localStorage.setItem("pending_order_id", order._id as string);
      const paymentRes = await initializePayment(guestEmail.trim(), Number(order.totalPrice), order._id as string);
      await openPaystackModal({
        key: process.env.NEXT_PUBLIC_PAYSTACK_KEY!,
        email: guestEmail.trim(),
        amount: Math.round(Number(order.totalPrice) * 100),
        reference: paymentRes.reference,
        channels: ['bank_transfer'],
        metadata: { orderId: order._id },
        onSuccess: (response: any) => {
          clearCart();
          router.push(`/order-success?orderId=${order._id}&reference=${response.reference}`);
        },
        onClose: () => {
          toast.info("Payment modal closed. You can try again from your orders page.");
          setLoading(false);
        },
      });
    } catch (err: unknown) {
      const msg =
        (err as any)?.response?.data?.message ??
        (err as any)?.message ??
        "Something went wrong. Please try again.";
      toast.error(msg);
      setLoading(false);
    }
  }

  async function handleCheckout() {
    if (items.length === 0) return;
    if (!isLoggedIn) {
      if (!validateAddress()) return;
      setGateStep("choose");
      setShowGate(true);
      return;
    }
    if (!validateAddress()) return;
    setLoading(true);
    try {
      await syncCartToBackend(items);
      const order = await createOrder({
        shippingAddress: address,
        deliveryMode,
        ...(coupon.trim() && { couponCode: coupon.trim().toUpperCase() }),
        ...(orderNote.trim() && { note: orderNote.trim() }),
      });
      if (isInternational) {
        clearCart();
        router.push(`/order-success?type=international&orderId=${order._id}`);
        return;
      }
      localStorage.setItem("pending_order_id", order._id as string);
      const paymentRes = await initializePayment(user!.email, Number(order.totalPrice), order._id as string);
      await openPaystackModal({
        key: process.env.NEXT_PUBLIC_PAYSTACK_KEY!,
        email: user!.email,
        amount: Math.round(Number(order.totalPrice) * 100),
        reference: paymentRes.reference,
        channels: ['bank_transfer'],
        metadata: { orderId: order._id },
        onSuccess: (response: any) => {
          clearCart();
          router.push(`/order-success?orderId=${order._id}&reference=${response.reference}`);
        },
        onClose: () => {
          toast.info("Payment modal closed. You can try again from your orders page.");
          setLoading(false);
        },
      });
    } catch (err: unknown) {
      const msg =
        (err as any)?.response?.data?.message ??
        (err as any)?.message ??
        "Something went wrong. Please try again.";
      toast.error(msg);
      setLoading(false);
    }
  }

  /* ── Empty state ──────────────────────────────────────────────────── */
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
        <ShoppingBag size={40} className="text-secondary/10" strokeWidth={1.2} />
        <div>
          <p className="font-serif text-3xl text-secondary/30 mb-2">Your bag is empty</p>
          <p className="font-sans text-sm text-secondary/30">Discover pieces made for you.</p>
        </div>
        <Link
          href="/products"
          className="mt-2 flex items-center gap-2 font-sans text-[10px] uppercase tracking-widest text-primary border-b border-primary/40 hover:border-primary pb-0.5 transition-colors"
        >
          Start Shopping <ArrowRight size={11} />
        </Link>
      </div>
    );
  }

  /* ── Main layout ──────────────────────────────────────────────────── */
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">

      {/* Page heading */}
      <div className="mb-10">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.35em] text-primary mb-2">Review & Checkout</p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight">Your Bag</h1>
        <p className="font-sans text-xs text-secondary/35 mt-1.5">{totalItems} {totalItems === 1 ? "item" : "items"}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-16 items-start">

        {/* ── LEFT: Items ──────────────────────────────────────────── */}
        <div>
          <div className="divide-y divide-secondary/15">
            {items.map((item) => {
              const optLabel = item.selectedOptions
                ? Object.entries(item.selectedOptions).map(([k, v]) => `${k}: ${v}`).join(" · ")
                : null;
              return (
                <div
                  key={`${item.id}-${JSON.stringify(item.selectedOptions)}`}
                  className="flex gap-5 py-7 first:pt-0"
                >
                  {/* Image */}
                  <div className="w-24 h-30 flex-shrink-0 overflow-hidden bg-muted rounded-sm" style={{ height: "7.5rem" }}>
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover object-center" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={18} className="text-secondary/15" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {item.category && (
                          <p className="font-sans text-[9px] uppercase tracking-widest text-primary mb-1">{item.category}</p>
                        )}
                        <p className="font-serif text-base text-secondary leading-snug line-clamp-2">{item.name}</p>
                        {optLabel && (
                          <p className="font-sans text-[10px] text-secondary/60 mt-1 tracking-wide">{optLabel}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeItem(item.id, item.selectedOptions)}
                        className="text-secondary/40 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5"
                        aria-label="Remove"
                      >
                        <X size={15} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      {/* Qty stepper */}
                      <div className="flex items-center gap-0 border border-secondary/25 rounded-sm">
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1, item.selectedOptions)}
                          className="w-8 h-8 flex items-center justify-center text-secondary/60 hover:text-secondary transition-colors"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-7 text-center font-sans text-xs text-secondary tabular-nums select-none">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1, item.selectedOptions)}
                          className="w-8 h-8 flex items-center justify-center text-secondary/60 hover:text-secondary transition-colors"
                        >
                          <Plus size={11} />
                        </button>
                      </div>

                      {/* Price */}
                      <p className="font-sans text-base font-semibold text-secondary">
                        {formatPrice(item.price * item.qty)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Policy note */}
          <div className="mt-8 pt-7 border-t border-secondary/8">
            <p className="font-sans text-[9px] uppercase tracking-widest text-secondary/30 mb-3">Exchange & Refund Policy</p>
            <ul className="space-y-2">
              {[
                "Items can be exchanged within 7 days of delivery — unworn, unwashed, tags attached.",
                "Exchanges for another size, colour, or equal-value product only.",
                "If no suitable exchange is available, a full refund is issued within 5–10 business days.",
              ].map((line) => (
                <li key={line} className="flex gap-2.5 font-sans text-[11px] text-secondary/45 leading-relaxed">
                  <span className="text-primary/60 flex-shrink-0 mt-px">—</span>
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/returns" className="inline-block mt-3 font-sans text-[9px] uppercase tracking-widest text-primary border-b border-primary/30 hover:border-primary transition-colors pb-px">
              Full policy
            </Link>
          </div>
        </div>

        {/* ── RIGHT: Checkout form ──────────────────────────────────── */}
        <div className="space-y-0 lg:sticky lg:top-24">

          {/* Delivery */}
          <div className="pb-7 border-b border-secondary/8">
            <p className="font-sans text-[9px] uppercase tracking-[0.25em] text-secondary/35 mb-4">Delivery Option</p>
            <div className="space-y-2">
              {DELIVERY_OPTIONS.map((opt) => {
                const selected = deliveryMode === opt.mode;
                return (
                  <label
                    key={opt.mode}
                    className={`flex items-center gap-3.5 p-3.5 rounded-lg border cursor-pointer transition-all duration-150 ${
                      selected ? "border-primary/50 bg-primary/4" : "border-secondary/10 hover:border-secondary/25"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMode"
                      value={opt.mode}
                      checked={selected}
                      onChange={() => setDeliveryMode(opt.mode)}
                      className="accent-primary flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-sans text-xs font-semibold leading-snug ${selected ? "text-secondary" : "text-secondary/70"}`}>
                        {opt.label}
                      </p>
                      <p className="font-sans text-[10px] text-secondary/35 mt-0.5 leading-snug">{opt.description}</p>
                    </div>
                    <p className="font-sans text-xs font-semibold text-secondary flex-shrink-0">
                      {opt.international ? <span className="text-secondary/40 font-normal text-[10px]">Custom</span> : formatPrice(opt.fee)}
                    </p>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Shipping address */}
          <div className="py-7 border-b border-secondary/8">
            <p className="font-sans text-[9px] uppercase tracking-[0.25em] text-secondary/35 mb-5">Shipping Address</p>
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Full Name *</label>
                <input type="text" value={address.fullName} onChange={(e) => setField("fullName", e.target.value)} placeholder="Jane Doe" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Phone *</label>
                <input type="tel" value={address.phone} onChange={(e) => setField("phone", e.target.value)} placeholder={isInternational ? "+1 555 000 0000" : "080XXXXXXXX"} className={inputCls} />
              </div>
              {isInternational && (
                <div>
                  <label className={labelCls}>Country *</label>
                  <input type="text" value={address.country ?? ""} onChange={(e) => setField("country", e.target.value)} placeholder="United Kingdom" className={inputCls} />
                </div>
              )}
              <div>
                <label className={labelCls}>Street Address *</label>
                <input type="text" value={address.address} onChange={(e) => setField("address", e.target.value)} placeholder={isInternational ? "14 Baker Street" : "12 Victoria Island, Plot 5B"} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>City *</label>
                  <input type="text" value={address.city} onChange={(e) => setField("city", e.target.value)} placeholder={isInternational ? "London" : "Lagos"} className={inputCls} />
                </div>
                <div>
                  {isInternational ? (
                    <>
                      <label className={labelCls}>Postcode</label>
                      <input type="text" value={address.zipCode ?? ""} onChange={(e) => setField("zipCode", e.target.value)} placeholder="SW1A 1AA" className={inputCls} />
                    </>
                  ) : (
                    <>
                      <label className={labelCls}>State *</label>
                      <select value={address.state} onChange={(e) => setField("state", e.target.value)} className={inputCls + " cursor-pointer"}>
                        <option value="">Select</option>
                        {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Coupon + Note */}
          <div className="py-7 border-b border-secondary/8 space-y-5">
            <div>
              <label className={labelCls}>Coupon Code</label>
              <div className="relative">
                <Tag size={12} className="absolute left-0 top-1/2 -translate-y-1/2 text-secondary/25" />
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="SUMMER20"
                  className={inputCls + " pl-5"}
                />
              </div>
              <p className="font-sans text-[9px] text-secondary/30 mt-1.5">Applied automatically at checkout.</p>
            </div>
            <div>
              <label className={labelCls}>Note to Seller</label>
              <textarea
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Special instructions, customisation requests…"
                rows={2}
                className="w-full px-0 py-2 border-0 border-b border-secondary/15 bg-transparent text-sm font-sans text-secondary placeholder:text-secondary/25 focus:outline-none focus:border-primary transition resize-none"
              />
            </div>
          </div>

          {/* Order summary */}
          <div className="py-7 border-b border-secondary/8 space-y-2.5">
            <p className="font-sans text-[9px] uppercase tracking-[0.25em] text-secondary/35 mb-4">Order Summary</p>
            {items.map((item) => (
              <div key={`${item.id}-s-${JSON.stringify(item.selectedOptions)}`} className="flex justify-between gap-3">
                <p className="font-sans text-xs text-secondary/70 truncate flex-1">
                  {item.name}{item.qty > 1 && <span className="text-secondary/50"> ×{item.qty}</span>}
                </p>
                <p className="font-sans text-xs text-secondary flex-shrink-0">{formatPrice(item.price * item.qty)}</p>
              </div>
            ))}
            <div className="flex justify-between pt-3 mt-1 border-t border-secondary/8">
              <span className="font-sans text-xs text-secondary/70">Subtotal</span>
              <span className="font-sans text-xs text-secondary">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-xs text-secondary/70">Delivery</span>
              <span className="font-sans text-xs text-secondary">
                {!deliveryMode
                  ? <span className="text-secondary/25 italic">Select option</span>
                  : selectedDelivery?.international
                  ? <span className="text-secondary/40">TBD</span>
                  : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-secondary/8">
              <span className="font-sans text-sm font-semibold text-secondary">Total</span>
              <span className="font-serif text-xl text-secondary">
                {selectedDelivery?.international ? `${formatPrice(subtotal)} + shipping` : formatPrice(orderTotal)}
              </span>
            </div>
            {currency !== "NGN" && (
              <p className="font-sans text-[9px] text-amber-600/60 pt-1">
                Shown in {currency} for reference — payment processed in NGN via Paystack.
              </p>
            )}
          </div>

          {/* Checkout CTA */}
          <div className="pt-7 space-y-3">
            {isInternational && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 mb-1">
                <span className="text-amber-500 text-base leading-none flex-shrink-0 mt-px">ⓘ</span>
                <p className="font-sans text-[11px] text-amber-800 leading-relaxed">
                  No payment now. We'll email you a shipping quote and payment link once your order is confirmed.
                </p>
              </div>
            )}
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="flex items-center justify-center gap-2.5 w-full py-4 bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? <><Loader2 size={14} className="animate-spin" /> Processing…</>
                : isInternational
                ? <><ArrowRight size={14} /> Place Order</>
                : <><ArrowRight size={14} /> Proceed to Payment</>
              }
            </button>
            <p className="font-sans text-[9px] text-center text-secondary/25 tracking-wide">
              {isInternational ? "No payment required at this step" : "Secured by Paystack"}
            </p>
          </div>
        </div>
      </div>

      {/* ── Checkout gate modal ──────────────────────────────────────── */}
      {showGate && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full sm:max-w-sm sm:rounded-2xl shadow-2xl overflow-hidden">

            <div className="flex items-center justify-between px-6 py-5 border-b border-secondary/8">
              <p className="font-serif text-lg text-secondary">
                {gateStep === "guest" ? "Guest Checkout" : "How to continue?"}
              </p>
              <button
                onClick={() => { setShowGate(false); setGateStep("choose"); }}
                className="text-secondary/25 hover:text-secondary transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-6 space-y-2.5">
              {gateStep === "choose" ? (
                <>
                  {[
                    { icon: Mail,     label: "Continue as Guest",  sub: "No account needed — just your email",        action: () => setGateStep("guest") },
                    { icon: User,     label: "Sign In",             sub: "Access your orders and saved details",        action: () => router.push("/user-login?redirect=/cart") },
                    { icon: UserPlus, label: "Create Account",      sub: "Track orders and checkout faster next time",  action: () => router.push("/register?redirect=/cart") },
                  ].map(({ icon: Icon, label, sub, action }) => (
                    <button
                      key={label}
                      onClick={action}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border border-secondary/10 hover:border-primary/30 hover:bg-primary/3 transition-all text-left group"
                    >
                      <div className="w-8 h-8 rounded-full bg-secondary/6 flex items-center justify-center flex-shrink-0">
                        <Icon size={14} className="text-secondary/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-sm font-semibold text-secondary">{label}</p>
                        <p className="font-sans text-[10px] text-secondary/40 mt-0.5">{sub}</p>
                      </div>
                      <ArrowRight size={12} className="text-secondary/20 group-hover:text-primary transition-colors flex-shrink-0" />
                    </button>
                  ))}
                </>
              ) : (
                <>
                  <p className="font-sans text-sm text-secondary/60 pb-1">
                    {isInternational
                      ? "We'll send your shipping quote and payment link here."
                      : "Enter your email for order confirmation."}
                  </p>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoFocus
                    className="w-full h-11 px-4 rounded-lg border border-secondary/15 text-sm font-sans text-secondary placeholder:text-secondary/25 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                  <button
                    onClick={proceedAsGuest}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full py-3.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 rounded-lg"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                    {isInternational ? "Place Order" : "Continue to Payment"}
                  </button>
                  <button
                    onClick={() => setGateStep("choose")}
                    className="w-full text-center font-sans text-[10px] text-secondary/30 hover:text-secondary transition-colors py-1"
                  >
                    ← Back
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
