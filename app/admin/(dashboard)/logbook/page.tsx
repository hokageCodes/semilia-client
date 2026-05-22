"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertTriangle,
  ImageOff,
  Search,
  BookOpen,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchLogbookEntries, deleteEntry, type LogbookEntry } from "../../../../lib/api/logbook";

const LIMIT = 10;
const HOMEPAGE_SLOTS = 5;

function StatusBadge({ active }: { active: boolean }) {
  return active ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold font-sans text-emerald-700">
      <Eye size={10} className="flex-shrink-0" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-semibold font-sans text-muted-foreground">
      <EyeOff size={10} className="flex-shrink-0" />
      Inactive
    </span>
  );
}

function pageNumbers(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  return [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
}

function PaginationBar({
  page,
  totalPages,
  total,
  limit,
  itemCount,
  filtered,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  itemCount: number;
  filtered: boolean;
  onPageChange: (p: number) => void;
}) {
  if (total <= 0 && itemCount === 0) return null;

  const rangeStart = total === 0 ? 0 : (page - 1) * limit + 1;
  const rangeEnd = total === 0 ? 0 : rangeStart + itemCount - 1;
  const pages = pageNumbers(page, totalPages);
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="flex flex-col gap-4 border-t border-border px-4 py-4 sm:px-5">
      <p className="text-center text-xs font-sans text-muted-foreground sm:text-left">
        {total > 0 ? (
          <>
            Showing <span className="font-medium text-secondary">{rangeStart}</span>
            –<span className="font-medium text-secondary">{rangeEnd}</span> of{" "}
            <span className="font-medium text-secondary">{total}</span>
            {filtered ? " matching" : ""} entr{total !== 1 ? "ies" : "y"}
            {totalPages > 1 ? (
              <>
                {" "}
                · Page {page} of {totalPages}
              </>
            ) : null}
          </>
        ) : (
          "No entries on this page"
        )}
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={!canPrev}
            className="flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border border-border text-secondary transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          {pages.map((p, i) => {
            const prev = pages[i - 1];
            const gap = prev !== undefined && p - prev > 1;
            return (
              <span key={p} className="flex items-center gap-1.5">
                {gap && <span className="px-1 text-xs text-muted-foreground">…</span>}
                <button
                  type="button"
                  onClick={() => onPageChange(p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border text-xs font-semibold font-sans transition-colors ${
                    p === page
                      ? "border-primary bg-primary text-white"
                      : "border-border text-secondary hover:bg-muted"
                  }`}
                >
                  {p}
                </button>
              </span>
            );
          })}
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={!canNext}
            className="flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border border-border text-secondary transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function EntryCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: LogbookEntry;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex gap-3">
        <div className="flex h-16 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
          {entry.image ? (
            <img src={entry.image} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageOff size={18} className="text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold font-sans text-secondary">{entry.caption}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge active={entry.isActive} />
            <span className="text-[11px] font-sans text-muted-foreground">Order {entry.order}</span>
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2 border-t border-border pt-3">
        <button
          type="button"
          onClick={onEdit}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border py-2 text-xs font-semibold font-sans text-secondary transition-colors hover:bg-muted"
        >
          <Pencil size={14} />
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete ${entry.caption}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

export default function AdminLogbookPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");
  const [deleteTarget, setDeleteTarget] = useState<LogbookEntry | null>(null);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-logbook", page, search, statusFilter],
    queryFn: () =>
      fetchLogbookEntries({
        page,
        limit: LIMIT,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
    retry: 1,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEntry,
    onSuccess: () => {
      if (entries.length <= 1 && page > 1) setPage((p) => p - 1);
      qc.invalidateQueries({ queryKey: ["admin-logbook"] });
      toast.success("Entry deleted");
      setDeleteTarget(null);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setDeleteTarget(null);
    },
  });

  const entries = data?.entries ?? [];
  const filteredTotal = data?.total ?? 0;
  const totalPages = Math.max(
    1,
    data?.totalPages ?? (filteredTotal > 0 ? Math.ceil(filteredTotal / LIMIT) : 1)
  );
  const stats = data?.stats ?? { total: 0, active: 0, inactive: 0 };
  const hasFilters = Boolean(search || statusFilter);
  const errorMessage = error instanceof Error ? error.message : "Failed to load entries.";
  const needsMoreActive = stats.active < HOMEPAGE_SLOTS;

  useEffect(() => {
    if (data && page > totalPages) setPage(totalPages);
  }, [data, page, totalPages]);

  function goToPage(next: number) {
    setPage(Math.max(1, Math.min(totalPages, next)));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  }

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">Logbook</h1>
          <p className="mt-0.5 text-sm font-sans text-muted-foreground">
            {hasFilters
              ? `${filteredTotal} matching · ${stats.total} total`
              : `${stats.total} entr${stats.total !== 1 ? "ies" : "y"} · ${stats.active} active on homepage`}
            {isFetching && !isLoading ? (
              <span className="ml-2 inline-flex items-center gap-1 text-primary">
                <Loader2 size={12} className="animate-spin" />
                Updating…
              </span>
            ) : null}
          </p>
          {needsMoreActive && !hasFilters && (
            <p className="mt-1 text-xs font-semibold font-sans text-amber-600">
              Need {HOMEPAGE_SLOTS - stats.active} more active {HOMEPAGE_SLOTS - stats.active === 1 ? "entry" : "entries"} for the homepage carousel (max {HOMEPAGE_SLOTS}).
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => router.push("/admin/logbook/new")}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold font-sans text-secondary shadow-gold transition-colors hover:bg-primary-dark sm:w-auto"
        >
          <Plus size={16} />
          Add entry
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BookOpen size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Total</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-secondary sm:text-2xl">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Eye size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Active</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-emerald-700 sm:text-2xl">{stats.active}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <EyeOff size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Inactive</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-muted-foreground sm:text-2xl">{stats.inactive}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <form onSubmit={handleSearch} className="flex min-w-0 flex-1 gap-2 sm:max-w-md">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search captions…"
              className="h-10 w-full rounded-md border border-border bg-white pl-9 pr-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
          <button
            type="submit"
            className="h-10 flex-shrink-0 rounded-md border border-border bg-white px-4 text-sm font-semibold font-sans text-secondary transition-colors hover:bg-muted"
          >
            Search
          </button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "" | "active" | "inactive");
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSearchInput("");
              setStatusFilter("");
              setPage(1);
            }}
            className="text-xs font-sans text-muted-foreground underline transition-colors hover:text-secondary"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        )}
        {isError && !isLoading && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-6 text-center">
            <p className="text-sm font-sans text-destructive">{errorMessage}</p>
            <p className="mt-2 text-xs font-sans text-muted-foreground">GET /api/logbook/all</p>
          </div>
        )}
        {!isLoading && !isError && entries.length === 0 && (
          <div className="rounded-xl border border-border bg-white py-16 text-center shadow-card">
            <BookOpen size={32} className="mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm font-sans text-muted-foreground">
              {hasFilters ? "No entries match your filters." : "No entries yet. Add your first one."}
            </p>
          </div>
        )}
        {!isLoading &&
          !isError &&
          entries.map((e) => (
            <EntryCard
              key={e._id}
              entry={e}
              onEdit={() => router.push(`/admin/logbook/${e._id}/edit`)}
              onDelete={() => setDeleteTarget(e)}
            />
          ))}
        {!isLoading && !isError && filteredTotal > 0 && (
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
            <PaginationBar
              page={page}
              totalPages={totalPages}
              total={filteredTotal}
              limit={LIMIT}
              itemCount={entries.length}
              filtered={hasFilters}
              onPageChange={goToPage}
            />
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white shadow-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-24 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Image
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Caption
                </th>
                <th className="w-20 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Order
                </th>
                <th className="w-28 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Status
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
              {isError && !isLoading && (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center">
                    <p className="text-sm font-sans text-destructive">{errorMessage}</p>
                    <p className="mt-2 text-xs font-sans text-muted-foreground">
                      GET /api/logbook/all · admin auth required
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && entries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <BookOpen size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm font-sans text-muted-foreground">
                      {hasFilters ? "No entries match your filters." : "No entries yet. Add your first one."}
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                entries.map((e) => (
                  <tr
                    key={e._id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-4 lg:px-5">
                      <div className="flex h-10 w-16 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {e.image ? (
                          <img src={e.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <ImageOff size={14} className="text-muted-foreground" />
                        )}
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-4 lg:max-w-md lg:px-5">
                      <p className="line-clamp-2 text-sm font-semibold font-sans text-secondary">{e.caption}</p>
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <span className="text-sm font-sans text-secondary">{e.order}</span>
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <StatusBadge active={e.isActive} />
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/logbook/${e._id}/edit`)}
                          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                          title="Edit"
                          aria-label={`Edit ${e.caption}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(e)}
                          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          title="Delete"
                          aria-label={`Delete ${e.caption}`}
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
          limit={LIMIT}
          itemCount={entries.length}
          filtered={hasFilters}
          onPageChange={goToPage}
        />
      </div>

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
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-secondary">Delete entry</h3>
                <p className="text-xs font-sans text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mb-6 text-sm font-sans text-secondary">
              Delete <span className="font-semibold">&ldquo;{deleteTarget.caption}&rdquo;</span>?
            </p>
            <div className="flex gap-3">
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
