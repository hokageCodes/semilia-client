import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

function apiBase() {
  return `${requirePublicApiUrl()}/api/orders`;
}

function authHeaders() {
  return devBearerHeaders("admin_token");
}

function storeAuthHeaders() {
  return devBearerHeaders("store_token");
}

function parseAxiosError(err: unknown, fallback: string): Error {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const msg = err.response?.data?.message as string | undefined;
    if (status === 401) return new Error("Session expired. Sign in to admin again.");
    if (status === 403) return new Error("Admin access required.");
    if (msg) return new Error(msg);
    if (err.code === "ERR_NETWORK") return new Error("Cannot reach the API. Check NEXT_PUBLIC_API_URL.");
  }
  return new Error(fallback);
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

export interface OrderStats {
  total: number;
  paid: number;
  pendingPayment: number;
  processing: number;
}

export interface OrderListResponse {
  orders: Order[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: OrderStats;
}

export async function fetchOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
  paymentStatus?: string;
}): Promise<OrderListResponse> {
  try {
    const res = await axios.get(`${apiBase()}/admin/all`, {
      params,
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    if (!Array.isArray(res.data?.orders)) {
      throw new Error("Unexpected API response. Use GET /api/orders/admin/all on the server.");
    }
    return res.data as OrderListResponse;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load orders");
  }
}

export async function updateOrderStatus(
  orderId: string,
  data: { orderStatus?: string; paymentStatus?: string; shippingFee?: number; trackingNumber?: string }
): Promise<Order> {
  try {
    const res = await axios.patch(`${apiBase()}/admin/${orderId}`, data, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Order;
  } catch (err) {
    throw parseAxiosError(err, "Update failed");
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  try {
    await axios.delete(`${apiBase()}/admin/${orderId}`, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
  } catch (err) {
    throw parseAxiosError(err, "Delete failed");
  }
}

export async function fetchMyOrders(): Promise<Order[]> {
  const res = await axios.get(apiBase(), { headers: storeAuthHeaders(), withCredentials: true });
  return res.data;
}

export async function fetchMyOrderById(orderId: string): Promise<Order> {
  const res = await axios.get(`${apiBase()}/${orderId}`, {
    headers: storeAuthHeaders(),
    withCredentials: true,
  });
  return res.data;
}

export async function trackOrderById(orderNumber: string): Promise<Order> {
  const res = await axios.get(`${apiBase()}/track/${orderNumber.trim()}`);
  return res.data;
}

export async function payExistingOrder(
  orderId: string,
  email: string
): Promise<{ authorization_url: string; reference: string }> {
  const res = await axios.post(`${requirePublicApiUrl()}/api/paystack/pay-order`, { orderId, email });
  const body = res.data as {
    status: boolean;
    message: string;
    data: { authorization_url: string; reference: string } | null;
  };
  if (!body.status || !body.data) throw new Error(body.message || "Failed to initialize payment");
  return body.data;
}
