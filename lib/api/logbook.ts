import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/logbook`;

function authHeaders() {
  const token = localStorage.getItem("admin_token");
  return { Authorization: `Bearer ${token}` };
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
  const res = await axios.post(`${BASE}/upload-image`, formData, {
    headers: authHeaders(),
  });
  return res.data;
}
