"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Loader2, Package, X, User, UserPlus, Mail,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../../../lib/CartContext";
import { useStoreAuth } from "../../../lib/StoreAuthContext";
import { useCurrency } from "../../../lib/CurrencyContext";
import {
  syncCartToBackend, createOrder, guestCreateOrder, initializePayment,
  type ShippingAddress,
} from "../../../lib/api/cart";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue",
  "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT",
  "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo",
  "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

// Mirror of backend delivery.ts — labels/descriptions only, fees are authoritative on server
const DELIVERY_OPTIONS = [
  { mode: "lagos_mainland",   label: "Lagos Mainland",          description: "Delivery within Lagos Mainland",                                fee: 3500,  international: false },
  { mode: "lagos_island",     label: "Lagos Island",            description: "Delivery within Lagos Island",                                  fee: 4500,  international: false },
  { mode: "nationwide_pickup",label: "Nationwide Pickup",       description: "Pick up at a designated location near you",                     fee: 6500,  international: false },
  { mode: "nationwide_home",  label: "Nationwide Home Delivery",description: "Delivered to your doorstep anywhere in Nigeria",                fee: 8500,  international: false },
  { mode: "international",    label: "International",           description: "Custom fee based on item weight — we'll contact you with a quote", fee: null, international: true  },
] as const;

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: "", phone: "", address: "", city: "", state: "",
};

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQty, subtotal, totalItems } = useCart();
  const { isLoggedIn, user } = useStoreAuth();

  const { formatPrice, currency } = useCurrency();
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [deliveryMode, setDeliveryMode] = useState<string>("");
  const [coupon, setCoupon] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [showGate, setShowGate] = useState(false);
  const [guestEmail, setGuestEmail] = useState("");
  const [gateStep, setGateStep] = useState<"choose" | "guest">("choose");

  const selectedDelivery = DELIVERY_OPTIONS.find((o) => o.mode === deliveryMode) ?? null;
  const shippingFee = selectedDelivery?.international === false ? (selectedDelivery.fee ?? 0) : 0;
  const orderTotal = subtotal + shippingFee;

  function setField(field: keyof ShippingAddress, value: string) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  function validateAddress(): boolean {
    if (!deliveryMode) { toast.error("Please select a delivery option"); return false; }
    if (!address.fullName.trim()) { toast.error("Full name is required"); return false; }
    if (!address.phone.trim()) { toast.error("Phone number is required"); return false; }
    if (!address.address.trim()) { toast.error("Street address is required"); return false; }
    if (!address.city.trim()) { toast.error("City is required"); return false; }
    if (!address.state) { toast.error("Please select a state"); return false; }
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

      if (selectedDelivery?.international) {
        items.forEach((item) => updateQty(item.id, 0, item.selectedOptions));
        router.push(`/order-success?type=international&orderId=${order._id}`);
        return;
      }

      localStorage.setItem("pending_order_id", order._id as string);
      const paymentRes = await initializePayment(guestEmail.trim(), order.totalPrice, order._id as string);
      window.location.href = paymentRes.data.authorization_url;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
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
      // 1. Sync localStorage cart → backend
      await syncCartToBackend(items);

      // 2. Create order
      const order = await createOrder({
        shippingAddress: address,
        deliveryMode,
        ...(coupon.trim() && { couponCode: coupon.trim().toUpperCase() }),
        ...(orderNote.trim() && { note: orderNote.trim() }),
      });

      // 3a. International: skip Paystack — order placed, we'll contact them
      if (selectedDelivery?.international) {
        items.forEach((item) => updateQty(item.id, 0, item.selectedOptions));
        router.push(`/order-success?type=international&orderId=${order._id}`);
        return;
      }

      // 3b. Standard: initialize Paystack payment
      localStorage.setItem("pending_order_id", order._id as string);
      const paymentRes = await initializePayment(user!.email, order.totalPrice, order._id as string);
      window.location.href = paymentRes.data.authorization_url;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Something went wrong. Please try again.";
      toast.error(msg);
      setLoading(false);
    }
  }

  /* ---------- empty state ---------- */
  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
          <ShoppingBag size={32} className="text-secondary/20" />
        </div>
        <div>
          <p className="font-serif text-2xl text-secondary/40 mb-2">Your bag is empty</p>
          <p className="font-sans text-sm text-secondary/30">
            Discover pieces made for you.
          </p>
        </div>
        <Link
          href="/products"
          className="px-8 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-1">
          Review & Checkout
        </p>
        <h1 className="font-serif text-3xl lg:text-4xl text-secondary">
          Your Bag
        </h1>
        <p className="font-sans text-xs text-secondary/40 mt-1">
          {totalItems} {totalItems === 1 ? "item" : "items"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10">

        {/* LEFT — Cart items */}
        <div className="space-y-0 border border-border rounded-xl overflow-hidden">
          {items.map((item) => {
            const optLabel = item.selectedOptions
              ? Object.entries(item.selectedOptions)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(" · ")
              : null;
            return (
              <div
                key={`${item.id}-${JSON.stringify(item.selectedOptions)}`}
                className="flex gap-4 p-5 border-b border-border last:border-0 bg-white"
              >
                {/* Thumbnail */}
                <div className="w-20 h-24 flex-shrink-0 bg-muted rounded-sm overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <Package size={16} className="text-muted-foreground/30" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {item.category && (
                        <p className="text-[9px] font-sans uppercase tracking-widest text-muted-foreground mb-0.5">
                          {item.category}
                        </p>
                      )}
                      <p className="font-sans text-sm font-medium text-secondary leading-snug line-clamp-2">
                        {item.name}
                      </p>
                      {optLabel && (
                        <p className="text-[10px] font-sans text-muted-foreground mt-0.5">{optLabel}</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id, item.selectedOptions)}
                      className="text-muted-foreground/40 hover:text-destructive transition-colors flex-shrink-0 mt-0.5"
                      aria-label="Remove"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Qty controls */}
                    <div className="flex items-center gap-1 border border-border rounded-sm">
                      <button
                        onClick={() => updateQty(item.id, item.qty - 1, item.selectedOptions)}
                        className="w-7 h-7 flex items-center justify-center text-secondary/50 hover:text-secondary transition-colors"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="w-6 text-center font-sans text-xs text-secondary tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, item.qty + 1, item.selectedOptions)}
                        className="w-7 h-7 flex items-center justify-center text-secondary/50 hover:text-secondary transition-colors"
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    {/* Line price */}
                    <p className="font-sans text-sm font-semibold text-secondary">
                      {formatPrice(item.price * item.qty)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT — Summary + Checkout */}
        <div className="space-y-6">

          {/* Order summary */}
          <div className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-heading text-base font-bold text-secondary mb-4">Order Summary</h2>
            <div className="space-y-2.5 pb-4 border-b border-border mb-4">
              {items.map((item) => (
                <div
                  key={`${item.id}-${JSON.stringify(item.selectedOptions)}`}
                  className="flex justify-between gap-3"
                >
                  <p className="font-sans text-xs text-secondary/70 truncate flex-1">
                    {item.name}
                    {item.qty > 1 && <span className="text-muted-foreground"> ×{item.qty}</span>}
                  </p>
                  <p className="font-sans text-xs font-medium text-secondary flex-shrink-0">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="font-sans text-xs text-muted-foreground">Subtotal</span>
              <span className="font-sans text-sm text-secondary">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="font-sans text-xs text-muted-foreground">Delivery</span>
              <span className="font-sans text-sm text-secondary">
                {!deliveryMode
                  ? <span className="text-muted-foreground italic text-xs">Select option</span>
                  : selectedDelivery?.international
                  ? <span className="text-muted-foreground text-xs">Custom — to be confirmed</span>
                  : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-border">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground font-semibold">Total</span>
              <span className="font-sans text-base font-bold text-secondary">
                {selectedDelivery?.international
                  ? `${formatPrice(subtotal)} + shipping`
                  : formatPrice(orderTotal)}
              </span>
            </div>

            {/* Coupon */}
            <div className="mt-5 pt-4 border-t border-border">
              <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/60 mb-2">
                Coupon Code
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                    placeholder="SUMMER20"
                    className="w-full h-9 pl-9 pr-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                  />
                </div>
              </div>
              <p className="font-sans text-[10px] text-muted-foreground mt-1.5">
                Discount applied automatically at checkout.
              </p>
            </div>

            {/* Non-NGN currency notice */}
            {currency !== "NGN" && (
              <p className="font-sans text-[10px] text-amber-600/70 mt-3">
                Prices shown in {currency} for reference. Payment is processed in NGN via Paystack.
              </p>
            )}
          </div>

          {/* Delivery options */}
          <div className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-heading text-base font-bold text-secondary mb-4">Delivery Option</h2>
            <div className="space-y-2.5">
              {DELIVERY_OPTIONS.map((opt) => {
                const selected = deliveryMode === opt.mode;
                return (
                  <label
                    key={opt.mode}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selected
                        ? "border-secondary bg-secondary/5"
                        : "border-border hover:border-secondary/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMode"
                      value={opt.mode}
                      checked={selected}
                      onChange={() => setDeliveryMode(opt.mode)}
                      className="mt-0.5 accent-secondary flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-sans text-sm font-semibold text-secondary">{opt.label}</p>
                        <p className="font-sans text-sm font-semibold text-secondary flex-shrink-0">
                          {opt.international ? (
                            <span className="text-muted-foreground text-xs">Custom</span>
                          ) : (
                            formatPrice(opt.fee)
                          )}
                        </p>
                      </div>
                      <p className="font-sans text-[11px] text-muted-foreground mt-0.5 leading-snug">
                        {opt.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Shipping address */}
          <div className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-heading text-base font-bold text-secondary mb-4">Shipping Address</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setField("fullName", e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full h-9 px-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50 mb-1.5">Phone *</label>
                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="080XXXXXXXX"
                  className="w-full h-9 px-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                />
              </div>
              <div>
                <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50 mb-1.5">Street Address *</label>
                <input
                  type="text"
                  value={address.address}
                  onChange={(e) => setField("address", e.target.value)}
                  placeholder="12 Victoria Island, Plot 5B"
                  className="w-full h-9 px-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50 mb-1.5">City *</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setField("city", e.target.value)}
                    placeholder="Lagos"
                    className="w-full h-9 px-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-sans font-semibold uppercase tracking-widest text-secondary/50 mb-1.5">State *</label>
                  <select
                    value={address.state}
                    onChange={(e) => setField("state", e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition bg-white"
                  >
                    <option value="">Select</option>
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Note to seller */}
          <div className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-heading text-base font-bold text-secondary mb-4">Note to Seller</h2>
            <textarea
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder="Any special instructions, customisation requests, or notes for your order..."
              rows={3}
              className="w-full px-3 py-2.5 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition resize-none"
            />
            <p className="font-sans text-[10px] text-muted-foreground mt-1.5">Optional — we&apos;ll do our best to accommodate your request.</p>
          </div>

          {/* Exchange & refund notice */}
          <div className="border border-border rounded-xl px-5 py-4 bg-white">
            <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/40 mb-2">Exchange & Refund Policy</p>
            <ul className="space-y-1.5">
              {[
                "Items can be exchanged within 7 days of delivery — unworn, unwashed, tags attached.",
                "Exchanges for another size, colour, or equal-value product only (subject to availability).",
                "If no suitable exchange is available, a full refund will be issued within 5–10 business days.",
              ].map((line) => (
                <li key={line} className="flex gap-2 font-sans text-[11px] text-secondary/55 leading-snug">
                  <span className="text-primary flex-shrink-0">*</span>
                  {line}
                </li>
              ))}
            </ul>
            <Link href="/returns" className="inline-block mt-3 font-sans text-[10px] uppercase tracking-widest text-primary border-b border-primary/30 hover:border-primary transition-colors pb-px">
              Full policy →
            </Link>
          </div>

          {/* CTA */}
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-4 bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed rounded-sm"
          >
            {loading ? (
              <><Loader2 size={15} className="animate-spin" /> Processing…</>
            ) : (
              <><ArrowRight size={15} /> Proceed to Payment</>
            )}
          </button>

          <p className="font-sans text-[10px] text-center text-muted-foreground">
            Payments are processed securely via Paystack.
          </p>
        </div>
      </div>

      {/* Checkout gate modal */}
      {showGate && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <p className="font-sans text-[10px] uppercase tracking-widest text-secondary/50">
                {gateStep === "guest" ? "Guest Checkout" : "How would you like to continue?"}
              </p>
              <button
                onClick={() => { setShowGate(false); setGateStep("choose"); }}
                className="text-secondary/30 hover:text-secondary transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-6 py-6 space-y-3">
              {gateStep === "choose" ? (
                <>
                  <button
                    onClick={() => setGateStep("guest")}
                    className="w-full flex items-center gap-4 p-4 rounded-lg border border-border hover:border-secondary/40 hover:bg-muted/30 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Mail size={15} className="text-primary" />
                    </div>
                    <div>
                      <p className="font-sans text-sm font-semibold text-secondary">Continue as Guest</p>
                      <p className="font-sans text-[11px] text-muted-foreground mt-0.5">No account needed — just your email</p>
                    </div>
                    <ArrowRight size={14} className="text-secondary/20 group-hover:text-secondary/50 ml-auto flex-shrink-0 transition-colors" />
                  </button>

                  <button
                    onClick={() => router.push("/user-login?redirect=/cart")}
                    className="w-full flex items-center gap-4 p-4 rounded-lg border border-border hover:border-secondary/40 hover:bg-muted/30 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-full bg-secondary/8 flex items-center justify-center flex-shrink-0">
                      <User size={15} className="text-secondary/60" />
                    </div>
                    <div>
                      <p className="font-sans text-sm font-semibold text-secondary">Sign In</p>
                      <p className="font-sans text-[11px] text-muted-foreground mt-0.5">Access your orders and saved details</p>
                    </div>
                    <ArrowRight size={14} className="text-secondary/20 group-hover:text-secondary/50 ml-auto flex-shrink-0 transition-colors" />
                  </button>

                  <button
                    onClick={() => router.push("/register?redirect=/cart")}
                    className="w-full flex items-center gap-4 p-4 rounded-lg border border-border hover:border-secondary/40 hover:bg-muted/30 transition-colors text-left group"
                  >
                    <div className="w-9 h-9 rounded-full bg-secondary/8 flex items-center justify-center flex-shrink-0">
                      <UserPlus size={15} className="text-secondary/60" />
                    </div>
                    <div>
                      <p className="font-sans text-sm font-semibold text-secondary">Create Account</p>
                      <p className="font-sans text-[11px] text-muted-foreground mt-0.5">Track orders and checkout faster next time</p>
                    </div>
                    <ArrowRight size={14} className="text-secondary/20 group-hover:text-secondary/50 ml-auto flex-shrink-0 transition-colors" />
                  </button>
                </>
              ) : (
                <>
                  <p className="font-sans text-sm text-secondary/70">
                    Enter your email to receive your order confirmation.
                  </p>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoFocus
                    className="w-full h-10 px-3 rounded-md border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
                  />
                  <button
                    onClick={proceedAsGuest}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-60 rounded-sm"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
                    Continue to Payment
                  </button>
                  <button
                    onClick={() => setGateStep("choose")}
                    className="w-full text-center font-sans text-[10px] text-muted-foreground hover:text-secondary transition-colors py-1"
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
