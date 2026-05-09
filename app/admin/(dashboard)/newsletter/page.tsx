"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search, Trash2, Download, ChevronLeft, ChevronRight,
  Loader2, AlertTriangle, Mail, CheckCircle, XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  fetchSubscribers,
  deleteSubscriber,
  downloadNewsletterExport,
  type Subscriber,
} from "../../../../lib/api/newsletter";

const LIMIT = 20;

function StatusBadge({ status }: { status: Subscriber["status"] }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-green-50 text-green-700 border-green-200">
      <CheckCircle size={10} />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-muted text-muted-foreground border-border">
      <XCircle size={10} />
      Unsubscribed
    </span>
  );
}

export default function AdminNewsletterPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null);

  const { data, isLoading, isError } = useQuery({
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
  const total = data?.total ?? 0;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  async function handleExport() {
    try {
      const blob = await downloadNewsletterExport();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "semilia-subscribers.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Export failed");
    }
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-secondary">Newsletter</h1>
          <p className="text-sm text-muted-foreground font-sans mt-0.5">
            {total} subscriber{total !== 1 ? "s" : ""} total
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 bg-secondary text-white text-[11px] font-sans font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-md"
        >
          <Download size={14} />
          Export CSV
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Total Subscribers", value: total, icon: Mail, color: "text-secondary" },
          { label: "Active", value: data ? subscribers.filter(s => s.status === "active").length : "—", icon: CheckCircle, color: "text-green-600" },
          { label: "Unsubscribed", value: data ? subscribers.filter(s => s.status === "unsubscribed").length : "—", icon: XCircle, color: "text-muted-foreground" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-border shadow-card px-5 py-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
              <Icon size={18} className={color} />
            </div>
            <div>
              <p className="text-xs font-sans text-muted-foreground uppercase tracking-widest mb-0.5">{label}</p>
              <p className="font-heading text-2xl font-bold text-secondary">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <form onSubmit={handleSearch} className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search email..."
            className="w-full h-9 pl-9 pr-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
        </select>

        {(search || statusFilter) && (
          <button
            onClick={() => { setSearch(""); setSearchInput(""); setStatusFilter(""); setPage(1); }}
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
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Email</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Status</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Source</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Subscribed</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <Loader2 size={28} className="animate-spin text-primary mx-auto" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={5} className="py-16 text-center">
                  <p className="text-sm text-muted-foreground font-sans">Failed to load subscribers.</p>
                </td>
              </tr>
            )}
            {!isLoading && !isError && subscribers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <Mail size={32} className="text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground font-sans">No subscribers yet.</p>
                </td>
              </tr>
            )}
            {subscribers.map((s) => (
              <tr
                key={s._id}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Mail size={12} className="text-primary" />
                    </div>
                    <p className="text-sm font-sans text-secondary">{s.email}</p>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={s.status} />
                </td>
                <td className="px-5 py-4">
                  <span className="text-xs font-sans text-muted-foreground capitalize">{s.source}</span>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">
                    {new Date(s.createdAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end">
                    <button
                      onClick={() => setDeleteTarget(s)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Remove subscriber"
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
              Page {page} of {totalPages} · {total} subscribers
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

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
          />
          <div className="relative z-10 bg-white rounded-xl shadow-luxury p-6 w-full max-w-sm mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-secondary">Remove Subscriber</h3>
                <p className="text-xs text-muted-foreground font-sans">This will permanently delete them from the list.</p>
              </div>
            </div>
            <p className="text-sm font-sans text-secondary mb-6">
              Remove <span className="font-semibold">{deleteTarget.email}</span> from your newsletter list?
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
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
