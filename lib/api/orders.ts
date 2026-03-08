import axios from "axios";

const BASE = "http://localhost:5000/api/orders";

function authHeaders() {
  const token = localStorage.getItem("admin_token");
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
  variant?: Record<string, string>;
}

export interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  totalPrice: number;
  discount?: number;
  shippingAddress?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  orderStatus: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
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
  data: { orderStatus?: string; paymentStatus?: string }
): Promise<Order> {
  const res = await axios.patch(`${BASE}/admin/${orderId}`, data, {
    headers: authHeaders(),
  });
  return res.data;
}

export async function deleteOrder(orderId: string): Promise<void> {
  await axios.delete(`${BASE}/admin/${orderId}`, { headers: authHeaders() });
}
