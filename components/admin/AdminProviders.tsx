"use client";
import { StoreAuthProvider } from "../../lib/StoreAuthContext";

export default function AdminProviders({ children }) {
  return <StoreAuthProvider>{children}</StoreAuthProvider>;
}
