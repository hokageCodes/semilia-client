import axios from "axios";
import { devBearerHeaders } from "./devBearer";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/newsletter`;

function adminHeaders() {
  return devBearerHeaders("admin_token");
}

export interface Subscriber {
  _id: string;
  email: string;
  status: "active" | "unsubscribed";
  source: string;
  createdAt: string;
}

export interface NewsletterStats {
  active: number;
  unsubscribed: number;
  total: number;
}

export interface SubscriberListResponse {
  subscribers: Subscriber[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: NewsletterStats;
}

export async function subscribeNewsletter(email: string): Promise<{ message: string; status: string }> {
  const res = await axios.post(`${BASE}/subscribe`, { email });
  return res.data;
}

export async function unsubscribeNewsletter(email: string): Promise<{ message: string; status: string }> {
  const res = await axios.post(`${BASE}/unsubscribe`, { email });
  return res.data;
}

/** Authenticated — returns status for the signed-in user only (no public email lookup). */
export async function checkMyNewsletterStatus(): Promise<{ subscribed: boolean; status: string | null }> {
  const res = await axios.get(`${BASE}/me-status`, { headers: devBearerHeaders("store_token") });
  return res.data;
}

export async function fetchSubscribers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<SubscriberListResponse> {
  const res = await axios.get(BASE, {
    params,
    headers: adminHeaders(),
    withCredentials: true,
  });
  return res.data;
}

export async function deleteSubscriber(id: string): Promise<void> {
  await axios.delete(`${BASE}/${id}`, { headers: adminHeaders(), withCredentials: true });
}

/** CSV download using cookie / dev Bearer — never puts JWT in query string. */
export async function downloadNewsletterExport(): Promise<Blob> {
  const res = await axios.get(`${BASE}/export`, {
    responseType: "blob",
    headers: adminHeaders(),
    withCredentials: true,
  });
  return res.data;
}
