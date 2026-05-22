import axios from "axios";
import { devBearerHeaders } from "./devBearer";
import { requirePublicApiUrl } from "./publicApiUrl";

function apiBase() {
  return `${requirePublicApiUrl()}/api/users`;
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

export interface CustomerStats {
  total: number;
  users: number;
  admins: number;
}

export interface CustomerListResponse {
  customers: Customer[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  stats?: CustomerStats;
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
  try {
    const res = await axios.get(`${apiBase()}/admin/all`, {
      params,
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    if (!Array.isArray(res.data?.customers)) {
      throw new Error("Unexpected API response. Use GET /api/users/admin/all on the server.");
    }
    return res.data as CustomerListResponse;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load customers");
  }
}

export async function fetchCustomerById(id: string): Promise<Customer> {
  try {
    const res = await axios.get(`${apiBase()}/admin/${id}`, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Customer;
  } catch (err) {
    throw parseAxiosError(err, "Failed to load customer");
  }
}

export async function updateCustomer(id: string, data: CustomerPayload): Promise<Customer> {
  try {
    const res = await axios.put(`${apiBase()}/admin/${id}`, data, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
    return res.data as Customer;
  } catch (err) {
    throw parseAxiosError(err, "Update failed");
  }
}

export async function deleteCustomer(id: string): Promise<void> {
  try {
    await axios.delete(`${apiBase()}/admin/${id}`, {
      headers: authHeaders(),
      withCredentials: true,
      timeout: 25_000,
    });
  } catch (err) {
    throw parseAxiosError(err, "Delete failed");
  }
}
