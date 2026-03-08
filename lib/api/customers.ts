import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/users`;

function authHeaders() {
  const token = localStorage.getItem("admin_token");
  return { Authorization: `Bearer ${token}` };
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  type?: "shipping" | "billing";
}

export interface Customer {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  addresses: Address[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerListResponse {
  customers: Customer[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CustomerPayload {
  name?: string;
  email?: string;
  role?: "user" | "admin";
  password?: string;
}

export async function fetchCustomers(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}): Promise<CustomerListResponse> {
  const res = await axios.get(`${BASE}/admin/all`, {
    params,
    headers: authHeaders(),
  });
  return res.data;
}

export async function fetchCustomerById(id: string): Promise<Customer> {
  const res = await axios.get(`${BASE}/admin/${id}`, { headers: authHeaders() });
  return res.data;
}

export async function updateCustomer(id: string, data: CustomerPayload): Promise<Customer> {
  const res = await axios.put(`${BASE}/admin/${id}`, data, { headers: authHeaders() });
  return res.data;
}

export async function deleteCustomer(id: string): Promise<void> {
  await axios.delete(`${BASE}/admin/${id}`, { headers: authHeaders() });
}
