import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

function apiBase() {
  return `${requirePublicApiUrl()}/api/collections`;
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

export interface Collection {
  _id: string;
  name: string;
  description?: string;
  bannerImage?: string;
  season?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollectionPayload {
  name: string;
  description?: string;
  bannerImage?: string;
  season?: string;
}

export interface CollectionStats {
  total: number;
  withBanner: number;
}

export interface CollectionListResponse {
  collections: Collection[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: CollectionStats;
}

/** Public storefront — all collections */
export async function fetchCollections(): Promise<Collection[]> {
  const res = await axios.get(apiBase(), { timeout: 25_000 });
  if (!Array.isArray(res.data)) return [];
  return res.data as Collection[];
}

/** Admin — paginated list */
export async function fetchAdminCollections(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<CollectionListResponse> {
  try {
    const res = await axios.get(`${apiBase()}/admin/all`, {
      params,
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    if (!Array.isArray(res.data?.collections)) {
      throw new Error("Unexpected API response. Use GET /api/collections/admin/all on the server.");
    }
    return res.data as CollectionListResponse;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load collections");
  }
}

export async function fetchCollectionById(id: string): Promise<Collection> {
  try {
    const res = await axios.get(`${apiBase()}/${id}`, { timeout: 25_000 });
    return res.data as Collection;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load collection");
  }
}

export async function createCollection(payload: CollectionPayload): Promise<Collection> {
  try {
    const res = await axios.post(apiBase(), payload, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Collection;
  } catch (err) {
    throw parseAxiosError(err, "Failed to create collection");
  }
}

export async function updateCollection(id: string, payload: CollectionPayload): Promise<Collection> {
  try {
    const res = await axios.put(`${apiBase()}/${id}`, payload, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Collection;
  } catch (err) {
    throw parseAxiosError(err, "Failed to update collection");
  }
}

export async function deleteCollection(id: string): Promise<void> {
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
