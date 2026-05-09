import axios from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/fx-rates`;

function adminAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("admin_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface FxRatesResponse {
  baseCurrency: "NGN";
  rates: {
    USD: number;
    CAD: number;
    GBP: number;
  };
  updatedAt: string | null;
}

export async function fetchFxRates(): Promise<FxRatesResponse> {
  const res = await axios.get(BASE);
  return res.data;
}

export async function updateFxRates(payload: {
  USD: number;
  CAD: number;
  GBP: number;
}): Promise<FxRatesResponse> {
  const res = await axios.put(`${BASE}/admin`, payload, {
    headers: adminAuthHeaders(),
  });
  return res.data;
}
