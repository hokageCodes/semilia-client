"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import { fetchProducts, deleteProduct, type Product } from "../../../../lib/api/products";
import ProductViewDrawer from "../../../../components/admin/ProductViewDrawer";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-100 text-gray-500 border-gray-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
  archived: "bg-red-50 text-red-600 border-red-200",
};

const LIMIT = 10;

export default function AdminProductsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-products", page, search, categoryFilter],
    queryFn: () =>
      fetchProducts({
        page,
        limit: LIMIT,
        search: search || undefined,
        category: categoryFilter || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product deleted");
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Delete failed");
      setDeleteTarget(null);
    },
  });

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  const router = useRouter();

  const products = data?.products ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  return (
    <div className="p-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-secondary">Products</h1>
          <p className="text-sm text-muted-foreground font-sans mt-0.5">
            {total} product{total !== 1 ? "s" : ""} in your catalogue
          </p>
        </div>
        <button
          onClick={() => router.push("/admin/products/new")}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-secondary rounded-md text-sm font-semibold font-sans hover:bg-primary-dark transition-colors shadow-gold"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-xs">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="w-full h-9 pl-4 pr-10 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
          />
        </form>

        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        >
          <option value="">All Categories</option>
          {["Women", "Men", "Accessories", "Kids"].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {(search || categoryFilter) && (
          <button
            onClick={() => { setSearch(""); setSearchInput(""); setCategoryFilter(""); setPage(1); }}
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
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest w-16">Image</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Product</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Category</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Price</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Availability</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Status</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="py-20 text-center">
                  <Loader2 size={28} className="animate-spin text-primary mx-auto" />
                </td>
              </tr>
            )}

            {isError && (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <p className="text-sm text-muted-foreground font-sans">Failed to load products.</p>
                </td>
              </tr>
            )}

            {!isLoading && !isError && products.length === 0 && (
              <tr>
                <td colSpan={7} className="py-20 text-center">
                  <p className="text-sm text-muted-foreground font-sans">No products found.</p>
                </td>
              </tr>
            )}

            {products.map((p) => (
              <tr
                key={p._id}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
              >
                {/* Image */}
                <td className="px-5 py-4">
                  <div className="w-12 h-12 rounded-md overflow-hidden bg-muted border border-border flex-shrink-0">
                    {p.mainImage ? (
                      <img src={p.mainImage} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">—</div>
                    )}
                  </div>
                </td>

                {/* Name */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary leading-tight">{p.name}</p>
                  {p.brand && <p className="text-xs text-muted-foreground mt-0.5">{p.brand}</p>}
                </td>

                {/* Category */}
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">{p.category?.main}</p>
                  <p className="text-xs text-muted-foreground">{p.category?.sub}</p>
                </td>

                {/* Price */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary">
                    ₦{p.price.toLocaleString()}
                  </p>
                  {p.originalPrice && (
                    <p className="text-xs text-muted-foreground line-through">
                      ₦{p.originalPrice.toLocaleString()}
                    </p>
                  )}
                </td>

                {/* Availability */}
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {p.soldOut && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded border bg-destructive/10 text-destructive border-destructive/20">
                        Sold out
                      </span>
                    )}
                    {p.preorderAvailable && (
                      <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded border bg-primary/10 text-primary border-primary/25">
                        Pre-order
                      </span>
                    )}
                    {!p.soldOut && !p.preorderAvailable && (
                      <span className="text-xs font-sans text-secondary">In stock</span>
                    )}
                  </div>
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${
                      STATUS_STYLES[p.status ?? "active"] ?? STATUS_STYLES.active
                    }`}
                  >
                    {p.status ?? "active"}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setViewProduct(p)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-secondary hover:bg-muted transition-colors"
                      title="View"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => router.push(`/admin/products/${p._id}/edit`)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(p)}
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

      {/* View drawer */}
      <ProductViewDrawer product={viewProduct} onClose={() => setViewProduct(null)} />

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
                <h3 className="font-heading text-base font-bold text-secondary">Delete Product</h3>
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
