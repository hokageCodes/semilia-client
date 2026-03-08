"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, Loader2, Package,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../../../lib/CartContext";
import { useStoreAuth } from "../../../lib/StoreAuthContext";
import {
  syncCartToBackend, createOrder, initializePayment,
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

  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [deliveryMode, setDeliveryMode] = useState<string>("");
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(false);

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

  async function handleCheckout() {
    if (items.length === 0) return;

    if (!isLoggedIn) {
      toast.error("Please sign in to proceed to checkout");
      router.push("/user-login?redirect=/cart");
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
      });

      // 3a. International: skip Paystack — order placed, we'll contact them
      if (selectedDelivery?.international) {
        // Clear local cart
        items.forEach((item) => updateQty(item.id, 0, item.selectedOptions));
        router.push(`/order-success?type=international&orderId=${order._id}`);
        return;
      }

      // 3b. Standard: initialize Paystack payment
      const paymentRes = await initializePayment(
        user!.email,
        order.totalPrice,
        order._id
      );

      // 4. Redirect to Paystack checkout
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
                      ₦{(item.price * item.qty).toLocaleString()}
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
                    ₦{(item.price * item.qty).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="font-sans text-xs text-muted-foreground">Subtotal</span>
              <span className="font-sans text-sm text-secondary">₦{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="font-sans text-xs text-muted-foreground">Delivery</span>
              <span className="font-sans text-sm text-secondary">
                {!deliveryMode
                  ? <span className="text-muted-foreground italic text-xs">Select option</span>
                  : selectedDelivery?.international
                  ? <span className="text-muted-foreground text-xs">Custom — to be confirmed</span>
                  : `₦${shippingFee.toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-border">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground font-semibold">Total</span>
              <span className="font-sans text-base font-bold text-secondary">
                {selectedDelivery?.international
                  ? `₦${subtotal.toLocaleString()} + shipping`
                  : `₦${orderTotal.toLocaleString()}`}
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
                            `₦${opt.fee.toLocaleString()}`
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

          {!isLoggedIn && (
            <p className="font-sans text-xs text-center text-muted-foreground">
              You&apos;ll need to{" "}
              <Link href="/user-login?redirect=/cart" className="text-primary underline underline-offset-2">
                sign in
              </Link>{" "}
              before checkout.
            </p>
          )}

          <p className="font-sans text-[10px] text-center text-muted-foreground">
            Payments are processed securely via Paystack.
          </p>
        </div>
      </div>
    </div>
  );
}
