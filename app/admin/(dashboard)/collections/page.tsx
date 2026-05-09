"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Loader2, AlertTriangle, ImageOff } from "lucide-react";
import { toast } from "react-toastify";
import { fetchCollections, deleteCollection, type Collection } from "../../../../lib/api/collections";

export default function AdminCollectionsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);

  const { data: collections = [], isLoading, isError } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: fetchCollections,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCollection,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-collections"] });
      toast.success("Collection deleted");
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Delete failed");
      setDeleteTarget(null);
    },
  });

  return (
    <div className="p-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-secondary">Collections</h1>
          <p className="text-sm text-muted-foreground font-sans mt-0.5">
            {collections.length} collection{collections.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/collections/new")}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-secondary rounded-md text-sm font-semibold font-sans hover:bg-primary-dark transition-colors shadow-gold"
        >
          <Plus size={16} />
          Add Collection
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest w-20">Banner</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Name</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Season</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Description</th>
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
                  <p className="text-sm text-muted-foreground font-sans">Failed to load collections.</p>
                </td>
              </tr>
            )}

            {!isLoading && !isError && collections.length === 0 && (
              <tr>
                <td colSpan={5} className="py-20 text-center">
                  <p className="text-sm text-muted-foreground font-sans">No collections yet. Add your first one.</p>
                </td>
              </tr>
            )}

            {collections.map((c) => (
              <tr
                key={c._id}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
              >
                {/* Banner */}
                <td className="px-5 py-4">
                  <div className="w-16 h-10 rounded-md overflow-hidden bg-muted border border-border flex items-center justify-center flex-shrink-0">
                    {c.bannerImage ? (
                      <img src={c.bannerImage} alt={c.name} className="w-full h-full object-cover" />
                    ) : (
                      <ImageOff size={14} className="text-muted-foreground" />
                    )}
                  </div>
                </td>

                {/* Name */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary">{c.name}</p>
                </td>

                {/* Season */}
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">{c.season || <span className="text-muted-foreground">—</span>}</p>
                </td>

                {/* Description */}
                <td className="px-5 py-4 max-w-xs">
                  <p className="text-sm font-sans text-muted-foreground truncate">
                    {c.description || "—"}
                  </p>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => router.push(`/admin/collections/${c._id}/edit`)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={14} />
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
                <h3 className="font-heading text-base font-bold text-secondary">Delete Collection</h3>
                <p className="text-xs text-muted-foreground font-sans">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm font-sans text-secondary mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold">"{deleteTarget.name}"</span>?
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
