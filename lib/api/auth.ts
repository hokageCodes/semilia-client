import axios from "axios";

export async function loginAdmin({ email, password }: { email: string; password: string }) {
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/admin/login`, { email, password });
    if (res.data?.token) return res.data;
    throw new Error(res.data?.message || "Invalid credentials");
  } catch (err: any) {
    if (err.response) {
      throw new Error(err.response.data?.message || "Invalid credentials");
    }
    throw err;
  }
}
