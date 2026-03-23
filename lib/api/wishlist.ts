import axios from "axios";
import type { Product } from "./products";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/wishlist`;

function headers() {
  const token = localStorage.getItem("store_token");
  return { Authorization: `Bearer ${token}` };
}

export interface WishlistResponse {
  products: Product[];
  page: number;
  limit: number;
  total: number;
}

export async function fetchWishlist(): Promise<WishlistResponse> {
  const res = await axios.get(BASE, { headers: headers() });
  return res.data;
}

export async function addToWishlist(productId: string): Promise<void> {
  await axios.post(`${BASE}/add`, { productId }, { headers: headers() });
}

export async function removeFromWishlist(productId: string): Promise<void> {
  await axios.delete(`${BASE}/remove`, {
    data: { productId },
    headers: headers(),
  });
}
