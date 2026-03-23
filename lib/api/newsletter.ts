import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/newsletter`;

function adminHeaders() {
  const token = localStorage.getItem("admin_token");
  return { Authorization: `Bearer ${token}` };
}

export interface Subscriber {
  _id: string;
  email: string;
  status: "active" | "unsubscribed";
  source: string;
  createdAt: string;
}

export interface SubscriberListResponse {
  subscribers: Subscriber[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function subscribeNewsletter(email: string): Promise<{ message: string; alreadySubscribed?: boolean }> {
  const res = await axios.post(`${BASE}/subscribe`, { email });
  return res.data;
}

export async function unsubscribeNewsletter(email: string): Promise<{ message: string }> {
  const res = await axios.post(`${BASE}/unsubscribe`, { email });
  return res.data;
}

export async function checkNewsletterStatus(email: string): Promise<{ subscribed: boolean; status: string | null }> {
  const res = await axios.get(`${BASE}/check`, { params: { email } });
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
  });
  return res.data;
}

export async function deleteSubscriber(id: string): Promise<void> {
  await axios.delete(`${BASE}/${id}`, { headers: adminHeaders() });
}

export function getExportUrl(): string {
  const token = localStorage.getItem("admin_token");
  return `${BASE}/export?token=${token}`;
}
