import axios from "axios";

export async function loginAdmin({ email, password }: { email: string; password: string }) {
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
    return res.data as {
      status: string;
      message: string;
      user: { _id: string; name: string; email: string; role: string };
      token?: string;
    };
  } catch (err: unknown) {
    if (err && typeof err === "object" && "response" in err) {
      const r = err as { response?: { data?: { message?: string } } };
      throw new Error(r.response?.data?.message || "Invalid credentials");
    }
    throw err;
  }
}
