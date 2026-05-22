"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Search,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchCustomers, deleteCustomer, type Customer } from "../../../../lib/api/customers";
import CustomerViewDrawer from "../../../../components/admin/CustomerViewDrawer";

const LIMIT = 10;

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/15">
      <span className="text-xs font-bold font-sans text-primary">{initials}</span>
    </div>
  );
}

function RoleBadge({ role }: { role: Customer["role"] }) {
  return role === "admin" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold font-sans text-primary">
      <ShieldCheck size={10} className="flex-shrink-0" />
      Admin
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-semibold font-sans text-muted-foreground">
      <User size={10} className="flex-shrink-0" />
      Customer
    </span>
  );
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function CustomerCard({
  customer,
  onView,
  onDelete,
}: {
  customer: Customer;
  onView: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex items-start gap-3">
        <Avatar name={customer.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold font-sans text-secondary">{customer.name}</p>
          <p className="mt-0.5 break-all text-xs font-sans text-muted-foreground">{customer.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <RoleBadge role={customer.role} />
            <span className="text-[11px] font-sans text-muted-foreground">
              {customer.addresses?.length ?? 0} address{(customer.addresses?.length ?? 0) !== 1 ? "es" : ""}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-sans text-muted-foreground">Joined {formatDate(customer.createdAt)}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2 border-t border-border pt-3">
        <button
          type="button"
          onClick={onView}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border py-2 text-xs font-semibold font-sans text-secondary transition-colors hover:bg-muted"
        >
          <Eye size={14} />
          View
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete ${customer.name}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

function PaginationBar({
  page,
  totalPages,
  total,
  filtered,
  onPrev,
  onNext,
}: {
  page: number;
  totalPages: number;
  total: number;
  filtered: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-center text-xs font-sans text-muted-foreground sm:text-left">
        Page {page} of {totalPages}
        {filtered ? ` · ${total} matching` : ""}
      </p>
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={page === 1}
          className="flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border border-border text-secondary transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="min-w-[4rem] text-center text-xs font-sans font-medium text-secondary">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={page === totalPages}
          className="flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border border-border text-secondary transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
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

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-customers", page, search, roleFilter],
    queryFn: () =>
      fetchCustomers({
        page,
        limit: LIMIT,
        search: search || undefined,
        role: roleFilter || undefined,
      }),
    retry: 1,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-customers"] });
      toast.success("Customer deleted");
      setDeleteTarget(null);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setDeleteTarget(null);
    },
  });

  const customers = data?.customers ?? [];
  const totalPages = data?.totalPages ?? 1;
  const filteredTotal = data?.total ?? 0;
  const stats = data?.stats ?? { total: 0, users: 0, admins: 0 };
  const hasFilters = Boolean(search || roleFilter);
  const errorMessage =
    error instanceof Error ? error.message : "Failed to load customers.";

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setSearchInput("");
    setRoleFilter("");
    setPage(1);
  }

  const statCards = [
    { label: "All accounts", value: stats.total, icon: Users, color: "text-secondary" },
    { label: "Customers", value: stats.users, icon: User, color: "text-secondary" },
    { label: "Admins", value: stats.admins, icon: ShieldCheck, color: "text-primary" },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">Customers</h1>
        <p className="mt-0.5 text-sm font-sans text-muted-foreground">
          {hasFilters
            ? `${filteredTotal} match${filteredTotal !== 1 ? "es" : ""} your filters`
            : `${stats.total} account${stats.total !== 1 ? "s" : ""} registered`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-xl border border-border bg-white px-4 py-4 shadow-card sm:px-5"
          >
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-muted">
              <Icon size={18} className={color} />
            </div>
            <div className="min-w-0">
              <p className="mb-0.5 text-[10px] font-sans uppercase tracking-widest text-muted-foreground sm:text-xs">
                {label}
              </p>
              <p className="font-heading text-xl font-bold text-secondary sm:text-2xl">
                {isLoading ? "—" : value.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
        <form onSubmit={handleSearch} className="relative w-full sm:max-w-md sm:flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email..."
            className="h-10 w-full rounded-md border border-border bg-white pl-9 pr-4 text-sm font-sans text-secondary placeholder:text-muted-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            aria-label="Search customers"
          />
        </form>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto sm:min-w-[10rem]"
          aria-label="Filter by role"
        >
          <option value="">All roles</option>
          <option value="user">Customer</option>
          <option value="admin">Admin</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="h-10 text-sm font-sans text-muted-foreground underline transition-colors hover:text-secondary sm:self-center"
          >
            Clear filters
          </button>
        )}
      </div>

      {isFetching && !isLoading && (
        <p className="text-center text-xs font-sans text-muted-foreground">Updating list…</p>
      )}

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        )}
        {isError && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-8 text-center">
            <p className="text-sm font-sans text-destructive">{errorMessage}</p>
            <p className="mt-2 text-xs font-sans text-muted-foreground">
              Endpoint: GET /api/users/admin/all
            </p>
          </div>
        )}
        {!isLoading && !isError && customers.length === 0 && (
          <div className="rounded-xl border border-border bg-white py-16 text-center">
            <Users size={32} className="mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm font-sans text-muted-foreground">
              {hasFilters ? "No customers match your filters." : "No customers found."}
            </p>
          </div>
        )}
        {!isLoading &&
          !isError &&
          customers.map((c) => (
            <CustomerCard
              key={c._id}
              customer={c}
              onView={() => setViewCustomer(c)}
              onDelete={() => setDeleteTarget(c)}
            />
          ))}
        {!isLoading && !isError && totalPages > 1 && (
          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={filteredTotal}
            filtered={hasFilters}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          />
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white shadow-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Customer
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:table-cell lg:px-5">
                  Email
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Role
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground sm:table-cell lg:px-5">
                  Addresses
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Joined
                </th>
                <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <Loader2 size={28} className="mx-auto animate-spin text-primary" />
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center">
                    <p className="text-sm font-sans text-destructive">{errorMessage}</p>
                    <p className="mt-2 text-xs font-sans text-muted-foreground">
                      GET /api/users/admin/all · admin Bearer token required
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <Users size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm font-sans text-muted-foreground">
                      {hasFilters ? "No customers match your filters." : "No customers found."}
                    </p>
                  </td>
                </tr>
              )}
              {customers.map((c) => (
                <tr
                  key={c._id}
                  className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-4 lg:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={c.name} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold font-sans text-secondary">{c.name}</p>
                        <p className="truncate text-xs font-sans text-muted-foreground lg:hidden">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-4 lg:table-cell lg:px-5">
                    <p className="max-w-[14rem] truncate text-sm font-sans text-secondary xl:max-w-xs">
                      {c.email}
                    </p>
                  </td>
                  <td className="px-4 py-4 lg:px-5">
                    <RoleBadge role={c.role} />
                  </td>
                  <td className="hidden px-4 py-4 sm:table-cell lg:px-5">
                    <span className="text-sm font-sans text-secondary">{c.addresses?.length ?? 0}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-sans text-secondary lg:px-5">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="px-4 py-4 lg:px-5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewCustomer(c)}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-secondary"
                        title="View"
                        aria-label={`View ${c.name}`}
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        title="Delete"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PaginationBar
          page={page}
          totalPages={totalPages}
          total={filteredTotal}
          filtered={hasFilters}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
        />
      </div>

      <CustomerViewDrawer
        customer={viewCustomer}
        onClose={() => setViewCustomer(null)}
        onUpdated={() => {
          qc.invalidateQueries({ queryKey: ["admin-customers"] });
          setViewCustomer(null);
        }}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
            aria-label="Close dialog"
          />
          <div className="relative z-10 w-full max-w-sm rounded-xl bg-white p-5 shadow-luxury sm:p-6">
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div className="min-w-0">
                <h3 className="font-heading text-base font-bold text-secondary">Delete customer</h3>
                <p className="text-xs font-sans text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mb-6 text-sm font-sans text-secondary">
              Delete <span className="font-semibold">{deleteTarget.name}</span>&apos;s account permanently?
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-md border border-border py-2.5 text-sm font-semibold font-sans text-secondary transition-colors hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(deleteTarget._id)}
                disabled={deleteMutation.isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-md bg-destructive py-2.5 text-sm font-semibold font-sans text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending && <Loader2 size={13} className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
