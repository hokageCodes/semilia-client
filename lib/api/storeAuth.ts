import axios, { AxiosError } from "axios";

const BASE = `${process.env.NEXT_PUBLIC_API_URL}/api/auth`;

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  status: string;
  message: string;
  /** Omitted in production (JWT only in httpOnly cookie). */
  token?: string;
  user: AuthUser;
}

export interface RegisterResponse {
  status: string;
  message: string;
  user: AuthUser;
}

/** Extract a human-readable message from any error shape */
function extractMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const serverMsg = err.response?.data?.message;
    if (serverMsg) return serverMsg;
    if (err.code === "ERR_NETWORK" || err.code === "ECONNREFUSED") {
      return "Unable to reach the server. Please check your connection and try again.";
    }
    if (err.response?.status === 429) {
      return "Too many attempts. Please wait 15 minutes and try again.";
    }
    if (err.response?.status === 500) {
      return "A server error occurred. Please try again later.";
    }
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred. Please try again.";
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  try {
    const res = await axios.post<LoginResponse>(`${BASE}/login`, {
      email,
      password,
    });
    return res.data;
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("[Auth/login] error:", err);
    }
    throw new Error(extractMessage(err));
  }
}

export async function registerRequest(
  name: string,
  email: string,
  password: string,
): Promise<{ status: string; message: string; email: string }> {
  try {
    const res = await axios.post(`${BASE}/register`, { name, email, password });
    return res.data;
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("[Auth/register] error:", err);
    }
    throw new Error(extractMessage(err));
  }
}

export async function verifyEmailRequest(
  email: string,
  code: string,
): Promise<LoginResponse> {
  try {
    const res = await axios.post<LoginResponse>(`${BASE}/verify-email`, { email, code });
    return res.data;
  } catch (err) {
    throw new Error(extractMessage(err));
  }
}

export async function resendVerificationRequest(email: string): Promise<void> {
  try {
    await axios.post(`${BASE}/resend-verification`, { email });
  } catch (err) {
    throw new Error(extractMessage(err));
  }
}
