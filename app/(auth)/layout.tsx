import { StoreAuthProvider } from "../../lib/StoreAuthContext";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <StoreAuthProvider>
      <div className="min-h-screen bg-white">
        {children}
      </div>
    </StoreAuthProvider>
  );
}
