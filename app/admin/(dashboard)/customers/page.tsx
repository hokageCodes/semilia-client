"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Trash2, ChevronLeft, ChevronRight, Loader2, AlertTriangle, Search, ShieldCheck, User } from "lucide-react";
import { toast } from "react-toastify";
import { fetchCustomers, deleteCustomer, type Customer } from "../../../../lib/api/customers";
import CustomerViewDrawer from "../../../../components/admin/CustomerViewDrawer";

const LIMIT = 15;

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
      <span className="text-xs font-bold font-sans text-primary">{initials}</span>
    </div>
  );
}

export default function AdminCustomersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-customers", page, search, roleFilter],
    queryFn: () =>
      fetchCustomers({
        page,
        limit: LIMIT,
        search: search || undefined,
        role: roleFilter || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-customers"] });
      toast.success("Customer deleted");
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Delete failed");
      setDeleteTarget(null);
    },
  });

  const customers = data?.customers ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-secondary">Customers</h1>
        <p className="text-sm text-muted-foreground font-sans mt-0.5">
          {total} customer{total !== 1 ? "s" : ""} registered
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            className="w-full h-9 pl-9 pr-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
          />
        </form>

        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        >
          <option value="">All Roles</option>
          <option value="user">Customer</option>
          <option value="admin">Admin</option>
        </select>

        {(search || roleFilter) && (
          <button
            onClick={() => { setSearch(""); setSearchInput(""); setRoleFilter(""); setPage(1); }}
            className="text-xs text-muted-foreground hover:text-secondary underline font-sans transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Customer</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Email</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Role</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Addresses</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Joined</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-20 text-center">
                  <Loader2 size={28} className="animate-spin text-primary mx-auto" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={6} className="py-16 text-center">
                  <p className="text-sm text-muted-foreground font-sans">Failed to load customers.</p>
                </td>
              </tr>
            )}
            {!isLoading && !isError && customers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-20 text-center">
                  <p className="text-sm text-muted-foreground font-sans">No customers found.</p>
                </td>
              </tr>
            )}
            {customers.map((c) => (
              <tr
                key={c._id}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
              >
                {/* Name */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} />
                    <p className="text-sm font-semibold font-sans text-secondary">{c.name}</p>
                  </div>
                </td>

                {/* Email */}
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">{c.email}</p>
                </td>

                {/* Role */}
                <td className="px-5 py-4">
                  {c.role === "admin" ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-primary/10 text-primary border-primary/20">
                      <ShieldCheck size={10} />
                      Admin
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-muted text-muted-foreground border-border">
                      <User size={10} />
                      Customer
                    </span>
                  )}
                </td>

                {/* Addresses */}
                <td className="px-5 py-4">
                  <span className="text-sm font-sans text-secondary">
                    {c.addresses?.length ?? 0}
                  </span>
                </td>

                {/* Joined */}
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric", month: "short", year: "numeric",
                        })
                      : "—"}
                  </p>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setViewCustomer(c)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-secondary hover:bg-muted transition-colors"
                      title="View"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-border">
            <p className="text-xs text-muted-foreground font-sans">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-border text-secondary hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="w-8 h-8 flex items-center justify-center rounded-md border border-border text-secondary hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View / Edit drawer */}
      <CustomerViewDrawer
        customer={viewCustomer}
        onClose={() => setViewCustomer(null)}
        onUpdated={() => {
          qc.invalidateQueries({ queryKey: ["admin-customers"] });
          setViewCustomer(null);
        }}
      />

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative z-10 bg-white rounded-xl shadow-luxury p-6 w-full max-w-sm mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-secondary">Delete Customer</h3>
                <p className="text-xs text-muted-foreground font-sans">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm font-sans text-secondary mb-6">
              Delete{" "}
              <span className="font-semibold">{deleteTarget.name}</span>'s account permanently?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-md border border-border text-sm font-semibold font-sans text-secondary hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteTarget._id)}
                disabled={deleteMutation.status === "pending"}
                className="flex-1 py-2.5 rounded-md bg-destructive text-white text-sm font-semibold font-sans hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {deleteMutation.status === "pending" && <Loader2 size={13} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
