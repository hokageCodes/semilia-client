import type { ReactNode } from "react";
import AdminSidebar from "./AdminSidebar";

export default function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 ml-32 flex flex-col min-h-screen">
        <main className="flex-1 px-2">{children}</main>
      </div>
    </div>
  );
}
