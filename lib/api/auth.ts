import axios from "axios";
import { extractAuthToken } from "./extractAuthToken";

export type AdminLoginResult = {
  status: string;
  message: string;
  user: { _id: string; name: string; email: string; role: string };
  token?: string;
};

export async function loginAdmin({
  email,
  password,
}: {
  email: string;
  password: string;
}): Promise<AdminLoginResult> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL?.trim()?.replace(/\/+$/, "");
    if (!base) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured.");
    }
    const res = await axios.post(
      `${base}/api/auth/admin/login`,
      { email, password },
      { withCredentials: true, timeout: 25_000 },
    );
    if (res.status >= 400 || !res.data?.user) {
      throw new Error(res.data?.message || "Invalid credentials");
    }
    const token = extractAuthToken(res.data);
    return {
      status: res.data.status ?? "success",
      message: res.data.message ?? "Login successful",
      user: res.data.user,
      ...(token ? { token } : {}),
    };
  } catch (err: unknown) {
    if (err && typeof err === "object" && "response" in err) {
      const r = err as { response?: { data?: { message?: string } } };
      throw new Error(r.response?.data?.message || "Invalid credentials");
    }
    throw err;
  }
}
