import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

function apiBase() {
  return `${requirePublicApiUrl()}/api/logbook`;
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

export interface LogbookEntry {
  _id: string;
  image: string;
  caption: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LogbookPayload {
  image: string;
  caption: string;
  order?: number;
  isActive?: boolean;
}

export interface LogbookStats {
  total: number;
  active: number;
  inactive: number;
}

export interface LogbookListResponse {
  entries: LogbookEntry[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: LogbookStats;
}

export async function fetchActiveEntries(): Promise<LogbookEntry[]> {
  const res = await axios.get(apiBase(), { timeout: 25_000 });
  if (!Array.isArray(res.data)) return [];
  return res.data as LogbookEntry[];
}

export async function fetchLogbookEntries(params?: {
  page?: number;
  limit?: number;
  status?: "active" | "inactive" | "";
  search?: string;
}): Promise<LogbookListResponse> {
  try {
    const res = await axios.get(`${apiBase()}/all`, {
      params,
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    if (!Array.isArray(res.data?.entries)) {
      throw new Error("Unexpected API response. Use GET /api/logbook/all on the server.");
    }
    return res.data as LogbookListResponse;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load logbook entries");
  }
}

export async function fetchEntryById(id: string): Promise<LogbookEntry> {
  try {
    const res = await axios.get(`${apiBase()}/${id}`, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as LogbookEntry;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load entry");
  }
}

export async function createEntry(payload: LogbookPayload): Promise<LogbookEntry> {
  try {
    const res = await axios.post(apiBase(), payload, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as LogbookEntry;
  } catch (err) {
    throw parseAxiosError(err, "Failed to create entry");
  }
}

export async function updateEntry(id: string, payload: LogbookPayload): Promise<LogbookEntry> {
  try {
    const res = await axios.put(`${apiBase()}/${id}`, payload, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as LogbookEntry;
  } catch (err) {
    throw parseAxiosError(err, "Failed to update entry");
  }
}

export async function deleteEntry(id: string): Promise<void> {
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

export async function uploadLogbookImage(file: File): Promise<{ url: string; public_id: string }> {
  const formData = new FormData();
  formData.append("image", file);
  try {
    const res = await axios.post(`${apiBase()}/upload-image`, formData, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 60_000,
    });
    return res.data;
  } catch (err) {
    throw parseAxiosError(err, "Image upload failed");
  }
}
