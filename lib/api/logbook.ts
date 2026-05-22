import axios from "axios";
import { devBearerHeaders } from "./devBearer";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/logbook`;

function authHeaders() {
  return devBearerHeaders("admin_token");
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

// Public — active entries only (used on storefront)
export async function fetchActiveEntries(): Promise<LogbookEntry[]> {
  const res = await axios.get(BASE);
  return res.data;
}

// Admin — all entries
export async function fetchAllEntries(): Promise<LogbookEntry[]> {
  const res = await axios.get(`${BASE}/all`, { headers: authHeaders() });
  return res.data;
}

export async function fetchEntryById(id: string): Promise<LogbookEntry> {
  const res = await axios.get(`${BASE}/${id}`, { headers: authHeaders() });
  return res.data;
}

export async function createEntry(payload: LogbookPayload): Promise<LogbookEntry> {
  const res = await axios.post(BASE, payload, { headers: authHeaders() });
  return res.data;
}

export async function updateEntry(id: string, payload: LogbookPayload): Promise<LogbookEntry> {
  const res = await axios.put(`${BASE}/${id}`, payload, { headers: authHeaders() });
  return res.data;
}

export async function deleteEntry(id: string): Promise<void> {
  await axios.delete(`${BASE}/${id}`, { headers: authHeaders() });
}

export async function uploadLogbookImage(file: File): Promise<{ url: string; public_id: string }> {
  const formData = new FormData();
  formData.append("image", file);
  try {
    const res = await axios.post(`${BASE}/upload-image`, formData, {
      headers: authHeaders(),
      withCredentials: true,
    });
    return res.data;
  } catch (err: unknown) {
    const msg =
      err && typeof err === "object" && "response" in err
        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
    throw new Error(msg || "Image upload failed");
  }
}
