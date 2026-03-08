import axios from "axios";
export async function loginAdmin({ email, password }: { email: string; password: string }) {
  console.log("LOGIN PAYLOAD", { email, password });
  try {
    const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, { email, password });
    console.log("LOGIN RESPONSE", res.data);
    if (res.data?.token) return res.data;
    throw new Error(res.data?.message || "Invalid credentials");
  } catch (err) {
    if (err.response) {
      console.error("LOGIN ERROR RESPONSE", err.response.data);
      throw new Error(err.response.data?.message || "Invalid credentials");
    }
    console.error("LOGIN ERROR", err);
    throw err;
  }
}

