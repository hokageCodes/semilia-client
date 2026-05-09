import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/orders`;

function authHeaders() {
  const token = localStorage.getItem("admin_token");
  return { Authorization: `Bearer ${token}` };
}

function storeAuthHeaders() {
  const token = localStorage.getItem("store_token");
  return { Authorization: `Bearer ${token}` };
}

export interface OrderItem {
  productId: string;
  productSnapshot?: {
    name: string;
    price: number;
    mainImage?: string;
    brand?: string;
    category?: { main: string; sub: string };
  };
  quantity: number;
  price: number;
  isPreorder?: boolean;
  variant?: Record<string, string>;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId?: string;
  guestEmail?: string;
  items: OrderItem[];
  totalPrice: number;
  discount?: number;
  shippingFee?: number;
  shippingFeePending?: boolean;
  deliveryMode?: string;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  trackingNumber?: string;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderListResponse {
  orders: Order[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// ── Admin ────────────────────────────────────────────────────────────────────

export async function fetchOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
}): Promise<OrderListResponse> {
  const res = await axios.get(`${BASE}/admin/all`, {
    params,
    headers: authHeaders(),
  });
  return res.data;
}

export async function updateOrderStatus(
  orderId: string,
  data: { orderStatus?: string; paymentStatus?: string; shippingFee?: number; trackingNumber?: string }
): Promise<Order> {
  const res = await axios.patch(`${BASE}/admin/${orderId}`, data, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function deleteOrder(orderId: string): Promise<void> {
  await axios.delete(`${BASE}/admin/${orderId}`, { headers: authHeaders() });
}

// ── Store (customer) ─────────────────────────────────────────────────────────

export async function fetchMyOrders(): Promise<Order[]> {
  const res = await axios.get(BASE, { headers: storeAuthHeaders() });
  return res.data;
}

export async function fetchMyOrderById(orderId: string): Promise<Order> {
  const res = await axios.get(`${BASE}/${orderId}`, { headers: storeAuthHeaders() });
  return res.data;
}

// Public tracking — no auth required
export async function trackOrderById(orderNumber: string): Promise<Order> {
  const res = await axios.get(`${BASE}/track/${orderNumber.trim()}`);
  return res.data;
}

// Public: initialize Paystack for an existing international order after fee is confirmed
export async function payExistingOrder(
  orderId: string,
  email: string
): Promise<{ authorization_url: string; reference: string }> {
  const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/paystack/pay-order`, { orderId, email });
  const body = res.data as { status: boolean; message: string; data: { authorization_url: string; reference: string } | null };
  if (!body.status || !body.data) throw new Error(body.message || 'Failed to initialize payment');
  return body.data;
}
