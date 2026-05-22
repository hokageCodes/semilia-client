import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

function apiBase() {
  return `${requirePublicApiUrl()}/api/products`;
}

function authHeaders() {
  return devBearerHeaders("admin_token");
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

export interface ProductStats {
  total: number;
  active: number;
  draft: number;
  soldOut: number;
}

export interface ProductListResponse {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: ProductStats;
}

/** Public storefront listing */
export async function fetchProducts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
  isFeatured?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: string;
}): Promise<ProductListResponse> {
  const res = await axios.get(apiBase(), { params, timeout: 25_000 });
  if (!Array.isArray(res.data?.products)) {
    throw new Error("Unexpected products API response");
  }
  return res.data as ProductListResponse;
}

/** Admin catalogue */
export async function fetchAdminProducts(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
}): Promise<ProductListResponse> {
  try {
    const res = await axios.get(`${apiBase()}/admin/all`, {
      params,
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    if (!Array.isArray(res.data?.products)) {
      throw new Error("Unexpected API response. Use GET /api/products/admin/all on the server.");
    }
    return res.data as ProductListResponse;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load products");
  }
}

export async function fetchProductById(id: string): Promise<Product> {
  try {
    const res = await axios.get(`${apiBase()}/${id}`, { timeout: 25_000 });
    return res.data as Product;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load product");
  }
}

export async function createProduct(data: ProductPayload): Promise<Product> {
  try {
    const res = await axios.post(apiBase(), data, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Product;
  } catch (err) {
    throw parseAxiosError(err, "Failed to create product");
  }
}

export async function updateProduct(id: string, data: Partial<ProductPayload>): Promise<Product> {
  try {
    const res = await axios.put(`${apiBase()}/${id}`, data, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Product;
  } catch (err) {
    throw parseAxiosError(err, "Failed to update product");
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await axios.delete(`${apiBase()}/${id}`, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
  } catch (err) {
    throw parseAxiosError(err, "Delete failed");
  }
}

export async function uploadProductImage(file: File): Promise<ProductImage> {
  const formData = new FormData();
  formData.append("image", file);
  try {
    const res = await axios.post(`${apiBase()}/upload-image`, formData, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 60_000,
    });
    return { url: res.data.url, public_id: res.data.public_id };
  } catch (err) {
    throw parseAxiosError(err, "Image upload failed");
  }
}
