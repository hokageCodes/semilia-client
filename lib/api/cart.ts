import axios from "axios";
import type { CartItem } from "../CartContext";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}`;

function authHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("store_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Clear all items from the backend cart */
export async function clearBackendCart(): Promise<void> {
  await axios.delete(`${BASE}/api/cart`, { headers: authHeaders() });
}

/** Add a single item to the backend cart */
export async function addItemToBackendCart(item: {
  productId: string;
  quantity: number;
  variant?: Record<string, string>;
}): Promise<void> {
  await axios.post(`${BASE}/api/cart/add`, item, { headers: authHeaders() });
}

/**
 * Sync the entire localStorage cart to the backend.
 * Clears the backend cart first, then adds every local item.
 */
export async function syncCartToBackend(items: CartItem[]): Promise<void> {
  await clearBackendCart();
  for (const item of items) {
    await addItemToBackendCart({
      productId: item.id,
      quantity: item.qty,
      variant: item.selectedOptions,
    });
  }
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country?: string;
  zipCode?: string;
}

/** Create an order from the backend cart */
export async function createOrder(payload: {
  shippingAddress: ShippingAddress;
  deliveryMode: string;
  couponCode?: string;
  note?: string;
}): Promise<{ _id: string; totalPrice: number; [key: string]: unknown }> {
  const res = await axios.post(`${BASE}/api/orders/checkout`, payload, {
    headers: authHeaders(),
  });
  return res.data;
}

/** Create a guest order (no account needed) */
export async function guestCreateOrder(payload: {
  guestEmail: string;
  cartItems: { productId: string; quantity: number; variant?: Record<string, string> }[];
  shippingAddress: ShippingAddress;
  deliveryMode: string;
  couponCode?: string;
  note?: string;
}): Promise<{ _id: string; totalPrice: number; [key: string]: unknown }> {
  const res = await axios.post(`${BASE}/api/orders/guest-checkout`, payload);
  return res.data;
}

/** Verify a completed Paystack payment and immediately mark the order as paid */
export async function verifyPayment(reference: string, orderId: string): Promise<void> {
  await axios.post(`${BASE}/api/paystack/verify`, { reference, orderId });
}

/** Initialize a Paystack payment transaction */
export async function initializePayment(
  email: string,
  amount: number,
  orderId: string
): Promise<{ authorization_url: string; reference: string }> {
  const res = await axios.post(`${BASE}/api/paystack/initialize`, {
    email,
    amount,
    orderId,
  });
  const body = res.data as { status: boolean; message: string; data: { authorization_url: string; reference: string } | null };
  if (!body.status || !body.data) {
    throw new Error(body.message || 'Failed to initialize payment');
  }
  return body.data;
}
