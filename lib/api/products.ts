import axios from "axios";
import { devBearerHeaders } from "./devBearer";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/products`;

function authHeaders() {
  return devBearerHeaders("admin_token");
}

export interface ProductImage {
  url: string;
  public_id: string;
}

export interface VariantOption {
  value: string;
}

export interface Variant {
  name: string;
  options: VariantOption[];
  required?: boolean;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  description?: string;
  brand?: string;
  price: number;
  originalPrice?: number;
  soldOut?: boolean;
  preorderAvailable?: boolean;
  category: { main: "Women" | "Men" | "Accessories" | "Kids"; sub: string };
  status?: "active" | "inactive" | "draft" | "archived";
  isFeatured?: boolean;
  tags?: string[];
  images?: ProductImage[];
  mainImage?: string;
  variants?: Variant[];
  metaTitle?: string;
  metaDescription?: string;
}

export interface Product extends ProductPayload {
  _id: string;
  slug?: string;
  rating?: number;
  numReviews?: number;
  mainImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductListResponse {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// List with optional filters
export async function fetchProducts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  isFeatured?: string;
}): Promise<ProductListResponse> {
  const res = await axios.get(BASE, { params });
  return res.data;
}

export async function fetchProductById(id: string): Promise<Product> {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
}

export async function createProduct(data: ProductPayload): Promise<Product> {
  const res = await axios.post(BASE, data, { headers: authHeaders() });
  return res.data;
}

export async function updateProduct(id: string, data: Partial<ProductPayload>): Promise<Product> {
  const res = await axios.put(`${BASE}/${id}`, data, { headers: authHeaders() });
  return res.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await axios.delete(`${BASE}/${id}`, { headers: authHeaders() });
}

// Upload a single image to Cloudinary via server
export async function uploadProductImage(file: File): Promise<ProductImage> {
  const formData = new FormData();
  formData.append("image", file);
  try {
    const res = await axios.post(`${BASE}/upload-image`, formData, {
      headers: authHeaders(),
      withCredentials: true,
    });
    return { url: res.data.url, public_id: res.data.public_id };
  } catch (err: unknown) {
    const msg =
      err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
    throw new Error(msg || "Image upload failed");
  }
}
