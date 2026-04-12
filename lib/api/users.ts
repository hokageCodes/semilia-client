import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/users`;

function headers() {
  const token = localStorage.getItem("store_token");
  return { Authorization: `Bearer ${token}` };
}

export interface Address {
  _id?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  type?: "shipping" | "billing";
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  addresses: Address[];
  createdAt?: string;
}

export async function fetchProfile(): Promise<UserProfile> {
  const res = await axios.get(`${BASE}/profile`, { headers: headers() });
  return res.data;
}

export async function updateProfile(data: {
  name?: string;
  email?: string;
  password?: string;
  addresses?: Address[];
}): Promise<UserProfile> {
  const res = await axios.put(`${BASE}/profile`, data, { headers: headers() });
  return res.data;
}

export async function deleteAccount(): Promise<void> {
  await axios.delete(`${BASE}/account`, { headers: headers() });
}
