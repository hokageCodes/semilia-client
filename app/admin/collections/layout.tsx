import type { ReactNode } from "react";
import AdminShell from "../../../components/admin/AdminShell";

export default function AdminCollectionsLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
