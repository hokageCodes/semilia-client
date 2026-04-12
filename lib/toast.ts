"use client";

import { toast } from "react-toastify";

/**
 * Parse an error into a user-facing string.
 * Handles:
 *  - Axios errors  → response.data.message
 *  - Plain Error   → message
 *  - Strings       → as-is
 *  - Unknown       → fallback
 */
export function parseError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!err) return fallback;

  // Axios / fetch response error
  const axiosMsg =
    (err as any)?.response?.data?.message ||
    (err as any)?.response?.data?.error;
  if (axiosMsg && typeof axiosMsg === "string") return axiosMsg;

  // Standard Error object
  if (err instanceof Error && err.message) return err.message;

  // Plain string
  if (typeof err === "string") return err;

  return fallback;
}

/** Show a backend/network error — red toast */
export function toastError(err: unknown, fallback?: string) {
  toast.error(parseError(err, fallback));
}

/** Show a success message */
export function toastSuccess(message: string) {
  toast.success(message);
}

/** Show an info/neutral message */
export function toastInfo(message: string) {
  toast.info(message);
}
