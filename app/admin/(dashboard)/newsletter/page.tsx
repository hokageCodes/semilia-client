"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Mail,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  fetchSubscribers,
  deleteSubscriber,
  downloadNewsletterExport,
  type Subscriber,
} from "../../../../lib/api/newsletter";

const LIMIT = 10;

function StatusBadge({ status }: { status: Subscriber["status"] }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[11px] font-semibold font-sans text-green-700">
      <CheckCircle size={10} className="flex-shrink-0" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-semibold font-sans text-muted-foreground">
      <XCircle size={10} className="flex-shrink-0" />
      Unsubscribed
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function SubscriberCard({
  subscriber,
  onDelete,
}: {
  subscriber: Subscriber;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Mail size={14} className="text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="break-all text-sm font-sans font-medium text-secondary">{subscriber.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={subscriber.status} />
            <span className="text-[11px] font-sans capitalize text-muted-foreground">{subscriber.source}</span>
          </div>
          <p className="mt-1.5 text-xs font-sans text-muted-foreground">Joined {formatDate(subscriber.createdAt)}</p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          title="Remove subscriber"
          aria-label={`Remove ${subscriber.email}`}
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
        {filtered ? ` · ${total} matching` : ` · ${total} on this page`}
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

export default function AdminNewsletterPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["admin-newsletter", page, search, statusFilter],
    queryFn: () =>
      fetchSubscribers({
        page,
        limit: LIMIT,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSubscriber,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-newsletter"] });
      toast.success("Subscriber removed");
      setDeleteTarget(null);
    },
    onError: () => {
      toast.error("Failed to remove subscriber");
      setDeleteTarget(null);
    },
  });

  const subscribers = data?.subscribers ?? [];
  const totalPages = data?.totalPages ?? 1;
  const filteredTotal = data?.total ?? 0;
  const stats = data?.stats ?? { active: 0, unsubscribed: 0, total: 0 };
  const hasFilters = Boolean(search || statusFilter);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  function clearFilters() {
    setSearch("");
    setSearchInput("");
    setStatusFilter("");
    setPage(1);
  }

  async function handleExport() {
    setExporting(true);
    try {
      const blob = await downloadNewsletterExport();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "semilia-subscribers.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Export downloaded");
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  }

  const statCards = [
    { label: "Total subscribers", value: stats.total, icon: Mail, color: "text-secondary" },
    { label: "Active", value: stats.active, icon: CheckCircle, color: "text-green-600" },
    { label: "Unsubscribed", value: stats.unsubscribed, icon: XCircle, color: "text-muted-foreground" },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">Newsletter</h1>
          <p className="mt-0.5 text-sm font-sans text-muted-foreground">
            {hasFilters
              ? `${filteredTotal} match${filteredTotal !== 1 ? "es" : ""} your filters`
              : `${stats.total} subscriber${stats.total !== 1 ? "s" : ""} total`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-secondary px-4 py-2.5 text-[11px] font-sans font-bold uppercase tracking-widest text-white transition-colors hover:bg-secondary/90 disabled:opacity-60 sm:w-auto"
        >
          {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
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

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-stretch">
        <form onSubmit={handleSearch} className="relative w-full sm:max-w-md sm:flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by email..."
            className="h-10 w-full rounded-md border border-border bg-white pl-9 pr-4 text-sm font-sans text-secondary placeholder:text-muted-foreground transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            aria-label="Search subscribers by email"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto sm:min-w-[10rem]"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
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

      {/* Loading overlay hint */}
      {isFetching && !isLoading && (
        <p className="text-center text-xs font-sans text-muted-foreground">Updating list…</p>
      )}

      {/* Mobile: cards */}
      <div className="space-y-3 md:hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        )}
        {isError && (
          <div className="rounded-xl border border-border bg-white py-12 text-center">
            <p className="text-sm font-sans text-muted-foreground">Failed to load subscribers.</p>
          </div>
        )}
        {!isLoading && !isError && subscribers.length === 0 && (
          <div className="rounded-xl border border-border bg-white py-16 text-center">
            <Mail size={32} className="mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm font-sans text-muted-foreground">
              {hasFilters ? "No subscribers match your filters." : "No subscribers yet."}
            </p>
          </div>
        )}
        {!isLoading &&
          !isError &&
          subscribers.map((s) => (
            <SubscriberCard key={s._id} subscriber={s} onDelete={() => setDeleteTarget(s)} />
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

      {/* Desktop / tablet: table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white shadow-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Email
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Status
                </th>
                <th className="hidden px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:table-cell lg:px-5">
                  Source
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Subscribed
                </th>
                <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <Loader2 size={28} className="mx-auto animate-spin text-primary" />
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <p className="text-sm font-sans text-muted-foreground">Failed to load subscribers.</p>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && subscribers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <Mail size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm font-sans text-muted-foreground">
                      {hasFilters ? "No subscribers match your filters." : "No subscribers yet."}
                    </p>
                  </td>
                </tr>
              )}
              {subscribers.map((s) => (
                <tr
                  key={s._id}
                  className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-4 lg:px-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <Mail size={12} className="text-primary" />
                      </div>
                      <p className="max-w-[12rem] truncate text-sm font-sans text-secondary xl:max-w-xs">
                        {s.email}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4 lg:px-5">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="hidden px-4 py-4 lg:table-cell lg:px-5">
                    <span className="text-xs font-sans capitalize text-muted-foreground">{s.source}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm font-sans text-secondary lg:px-5">
                    {formatDate(s.createdAt)}
                  </td>
                  <td className="px-4 py-4 lg:px-5">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(s)}
                        className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        title="Remove subscriber"
                        aria-label={`Remove ${s.email}`}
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

      {/* Delete modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-subscriber-title"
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
                <h3 id="delete-subscriber-title" className="font-heading text-base font-bold text-secondary">
                  Remove subscriber
                </h3>
                <p className="text-xs font-sans text-muted-foreground">
                  This permanently deletes them from your list.
                </p>
              </div>
            </div>
            <p className="mb-6 break-all text-sm font-sans text-secondary">
              Remove <span className="font-semibold">{deleteTarget.email}</span>?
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
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
