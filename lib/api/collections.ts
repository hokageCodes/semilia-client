import axios from "axios";
import { devBearerHeaders } from "./devBearer";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/collections`;

function authHeaders() {
  return devBearerHeaders("admin_token");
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

export async function fetchCollections(): Promise<Collection[]> {
  const res = await axios.get(BASE);
  return res.data;
}

export async function fetchCollectionById(id: string): Promise<Collection> {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
}

export async function createCollection(payload: CollectionPayload): Promise<Collection> {
  const res = await axios.post(BASE, payload, { headers: authHeaders() });
  return res.data;
}

export async function updateCollection(id: string, payload: CollectionPayload): Promise<Collection> {
  const res = await axios.put(`${BASE}/${id}`, payload, { headers: authHeaders() });
  return res.data;
}

export async function deleteCollection(id: string): Promise<void> {
  await axios.delete(`${BASE}/${id}`, { headers: authHeaders() });
}
