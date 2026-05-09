import AdminProviders from "../../components/admin/AdminProviders";

/** Shell + sidebar live only under `(dashboard)` so `/admin/login` stays a centered page. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminProviders>{children}</AdminProviders>;
}
