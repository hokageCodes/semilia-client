"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Loader2, AlertTriangle, ImageOff } from "lucide-react";
import { toast } from "react-toastify";
import { fetchAllEntries, deleteEntry, type LogbookEntry } from "../../../../lib/api/logbook";

export default function AdminLogbookPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<LogbookEntry | null>(null);

  const { data: entries = [], isLoading, isError } = useQuery({
    queryKey: ["admin-logbook"],
    queryFn: fetchAllEntries,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEntry,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-logbook"] });
      toast.success("Entry deleted");
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Delete failed");
      setDeleteTarget(null);
    },
  });

  const active = entries.filter((e) => e.isActive).length;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-secondary">Logbook</h1>
          <p className="text-sm text-muted-foreground font-sans mt-0.5">
            {entries.length} entr{entries.length !== 1 ? "ies" : "y"} — {active} active
            {active < 5 && (
              <span className="ml-2 text-amber-600 font-semibold">
                (need {5 - active} more active to show on homepage)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/logbook/new")}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-secondary rounded-md text-sm font-semibold font-sans hover:bg-primary-dark transition-colors shadow-gold"
        >
          <Plus size={16} /> Add Entry
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest w-20">Image</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Caption</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest w-24">Order</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest w-24">Status</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={5} className="py-20 text-center">
                <Loader2 size={28} className="animate-spin text-primary mx-auto" />
              </td></tr>
            )}
            {isError && (
              <tr><td colSpan={5} className="py-16 text-center">
                <p className="text-sm text-muted-foreground font-sans">Failed to load entries.</p>
              </td></tr>
            )}
            {!isLoading && !isError && entries.length === 0 && (
              <tr><td colSpan={5} className="py-20 text-center">
                <p className="text-sm text-muted-foreground font-sans">No entries yet. Add your first one.</p>
              </td></tr>
            )}
            {entries.map((e) => (
              <tr key={e._id} className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-5 py-4">
                  <div className="w-16 h-10 rounded-md overflow-hidden bg-muted border border-border flex items-center justify-center">
                    {e.image
                      ? <img src={e.image} alt={e.caption} className="w-full h-full object-cover" />
                      : <ImageOff size={14} className="text-muted-foreground" />
                    }
                  </div>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary">{e.caption}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">{e.order}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    e.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-100 text-gray-500 border-gray-200"
                  }`}>
                    {e.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => router.push(`/admin/logbook/${e._id}/edit`)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(e)}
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
      </div>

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
                <h3 className="font-heading text-base font-bold text-secondary">Delete Entry</h3>
                <p className="text-xs text-muted-foreground font-sans">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm font-sans text-secondary mb-6">
              Delete <span className="font-semibold">"{deleteTarget.caption}"</span>?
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
