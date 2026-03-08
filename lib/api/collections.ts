import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/collections`;

export interface Collection {
  _id: string;
  name: string;
  description?: string;
  bannerImage?: string;
  season?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function fetchCollections(): Promise<Collection[]> {
  const res = await axios.get(BASE);
  return res.data;
}

export async function fetchCollectionById(id: string): Promise<Collection> {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data;
}
