import axios, { AxiosError } from "axios";
import { requirePublicApiUrl } from "./publicApiUrl";

function authBase(): string {
  return `${requirePublicApiUrl()}/api/auth`;
}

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
    if (err.code === "ECONNABORTED" || err.message?.toLowerCase().includes("timeout")) {
      return "Login timed out reaching the API. Confirm NEXT_PUBLIC_API_URL matches your deployed API, the API project has MONGODB_URI set, and MongoDB Atlas isn’t paused; on Vercel Hobby, cold starts may need a retry.";
    }
    if (err.code === "ERR_NETWORK" || err.code === "ECONNREFUSED") {
      return "Unable to reach the server. Please check your connection and try again.";
    }
    if (err.response?.status === 429) {
      return "Too many attempts. Please wait 15 minutes and try again.";
    }
    if (err.response?.status === 500) {
      return "A server error occurred. Please try again later.";
    }
    if (err.response?.status === 502 || err.response?.status === 504) {
      return "The API stopped responding (timeout). Check Vercel function maxDuration, MongoDB Atlas (cluster not paused), and NEXT_PUBLIC_API_URL.";
    }
    if (err.response?.status === 503) {
      return "Service temporarily unavailable (often database). Try again in a moment.";
    }
  }
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred. Please try again.";
}

/** Atlas pause + cold start can exceed 10s; stay below typical browser limits */
const AUTH_TIMEOUT_MS = 55_000;

export async function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  try {
    const res = await axios.post<LoginResponse>(
      `${authBase()}/login`,
      { email, password },
      { timeout: AUTH_TIMEOUT_MS },
    );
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
    const res = await axios.post(`${authBase()}/register`, { name, email, password });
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
    const res = await axios.post<LoginResponse>(`${authBase()}/verify-email`, { email, code });
    return res.data;
  } catch (err) {
    throw new Error(extractMessage(err));
  }
}

export async function resendVerificationRequest(email: string): Promise<void> {
  try {
    await axios.post(`${authBase()}/resend-verification`, { email });
  } catch (err) {
    throw new Error(extractMessage(err));
  }
}
