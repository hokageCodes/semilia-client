import AdminShell from "../../components/admin/AdminShell";
import AdminProviders from "../../components/admin/AdminProviders";

export default function AdminLayout({ children }) {
  return (
    <AdminProviders>
      <AdminShell>{children}</AdminShell>
    </AdminProviders>
  );
}
