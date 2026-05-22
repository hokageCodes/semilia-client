"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  AlertTriangle,
  Search,
  Package,
  CheckCircle,
  FileEdit,
  Ban,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchAdminProducts, deleteProduct, type Product } from "../../../../lib/api/products";
import ProductViewDrawer from "../../../../components/admin/ProductViewDrawer";

const LIMIT = 10;

const CATEGORIES = ["Women", "Men", "Accessories", "Kids"] as const;
const STATUSES = ["active", "inactive", "draft", "archived"] as const;

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-100 text-gray-500 border-gray-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
  archived: "bg-red-50 text-red-600 border-red-200",
};

function formatNaira(n: number) {
  return `₦${n.toLocaleString()}`;
}

function StatusBadge({ status }: { status?: string }) {
  const s = status ?? "active";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold font-sans capitalize ${
        STATUS_STYLES[s] ?? STATUS_STYLES.active
      }`}
    >
      {s}
    </span>
  );
}

function AvailabilityTags({ product }: { product: Product }) {
  return (
    <div className="flex flex-wrap gap-1">
      {product.soldOut && (
        <span className="rounded border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-destructive">
          Sold out
        </span>
      )}
      {product.preorderAvailable && (
        <span className="rounded border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
          Pre-order
        </span>
      )}
      {!product.soldOut && !product.preorderAvailable && (
        <span className="text-xs font-sans text-secondary">In stock</span>
      )}
    </div>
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
            {filtered ? " matching" : ""} product{total !== 1 ? "s" : ""}
            {totalPages > 1 ? (
              <>
                {" "}
                · Page {page} of {totalPages}
              </>
            ) : null}
          </>
        ) : (
          "No products on this page"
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

function ProductCard({
  product,
  onView,
  onEdit,
  onDelete,
}: {
  product: Product;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex gap-3">
        <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-border bg-muted">
          {product.mainImage ? (
            <img src={product.mainImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">—</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-semibold font-sans text-secondary">{product.name}</p>
          {product.brand && <p className="text-xs font-sans text-muted-foreground">{product.brand}</p>}
          <p className="mt-1 text-sm font-semibold font-sans text-secondary">{formatNaira(product.price)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={product.status} />
            <span className="text-[11px] font-sans text-muted-foreground">
              {product.category?.main}
              {product.category?.sub ? ` · ${product.category.sub}` : ""}
            </span>
          </div>
          <div className="mt-2">
            <AvailabilityTags product={product} />
          </div>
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
          onClick={onEdit}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          aria-label={`Edit ${product.name}`}
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Delete ${product.name}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

export default function AdminProductsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-products", page, search, categoryFilter, statusFilter],
    queryFn: () =>
      fetchAdminProducts({
        page,
        limit: LIMIT,
        search: search || undefined,
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
      }),
    retry: 1,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      if (products.length <= 1 && page > 1) setPage((p) => p - 1);
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product deleted");
      setDeleteTarget(null);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setDeleteTarget(null);
    },
  });

  const products = data?.products ?? [];
  const filteredTotal = data?.total ?? 0;
  const totalPages = Math.max(
    1,
    data?.totalPages ?? (filteredTotal > 0 ? Math.ceil(filteredTotal / LIMIT) : 1)
  );
  const stats = data?.stats ?? { total: 0, active: 0, draft: 0, soldOut: 0 };
  const hasFilters = Boolean(search || categoryFilter || statusFilter);
  const errorMessage = error instanceof Error ? error.message : "Failed to load products.";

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
          <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">Products</h1>
          <p className="mt-0.5 text-sm font-sans text-muted-foreground">
            {hasFilters
              ? `${filteredTotal} matching · ${stats.total} in catalogue`
              : `${stats.total} product${stats.total !== 1 ? "s" : ""} in your catalogue`}
            {isFetching && !isLoading ? (
              <span className="ml-2 inline-flex items-center gap-1 text-primary">
                <Loader2 size={12} className="animate-spin" />
                Updating…
              </span>
            ) : null}
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/admin/products/new")}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold font-sans text-secondary shadow-gold transition-colors hover:bg-primary-dark sm:w-auto"
        >
          <Plus size={16} />
          Add product
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Package size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Total</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-secondary sm:text-2xl">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Active</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-emerald-700 sm:text-2xl">{stats.active}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileEdit size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Draft</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-amber-700 sm:text-2xl">{stats.draft}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Ban size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Sold out</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-red-600 sm:text-2xl">{stats.soldOut}</p>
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
              placeholder="Search products…"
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
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSearchInput("");
              setCategoryFilter("");
              setStatusFilter("");
              setPage(1);
            }}
            className="text-xs font-sans text-muted-foreground underline transition-colors hover:text-secondary"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Mobile */}
      <div className="space-y-3 md:hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        )}
        {isError && !isLoading && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-6 text-center">
            <p className="text-sm font-sans text-destructive">{errorMessage}</p>
            <p className="mt-2 text-xs font-sans text-muted-foreground">GET /api/products/admin/all</p>
          </div>
        )}
        {!isLoading && !isError && products.length === 0 && (
          <div className="rounded-xl border border-border bg-white py-16 text-center shadow-card">
            <Package size={32} className="mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm font-sans text-muted-foreground">
              {hasFilters ? "No products match your filters." : "No products found."}
            </p>
          </div>
        )}
        {!isLoading &&
          !isError &&
          products.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              onView={() => setViewProduct(p)}
              onEdit={() => router.push(`/admin/products/${p._id}/edit`)}
              onDelete={() => setDeleteTarget(p)}
            />
          ))}
        {!isLoading && !isError && filteredTotal > 0 && (
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
            <PaginationBar
              page={page}
              totalPages={totalPages}
              total={filteredTotal}
              limit={LIMIT}
              itemCount={products.length}
              filtered={hasFilters}
              onPageChange={goToPage}
            />
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white shadow-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="w-16 px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Image
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Product
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Category
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Price
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Availability
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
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
                  <td colSpan={7} className="py-20 text-center">
                    <Loader2 size={28} className="mx-auto animate-spin text-primary" />
                  </td>
                </tr>
              )}
              {isError && !isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <p className="text-sm font-sans text-destructive">{errorMessage}</p>
                    <p className="mt-2 text-xs font-sans text-muted-foreground">
                      GET /api/products/admin/all · admin auth required
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && products.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <Package size={32} className="mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-sm font-sans text-muted-foreground">
                      {hasFilters ? "No products match your filters." : "No products found."}
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                products.map((p) => (
                  <tr
                    key={p._id}
                    className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-4 lg:px-5">
                      <div className="h-12 w-12 overflow-hidden rounded-md border border-border bg-muted">
                        {p.mainImage ? (
                          <img src={p.mainImage} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                            —
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <p className="text-sm font-semibold font-sans leading-tight text-secondary">{p.name}</p>
                      {p.brand && <p className="mt-0.5 text-xs text-muted-foreground">{p.brand}</p>}
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <p className="text-sm font-sans text-secondary">{p.category?.main}</p>
                      <p className="text-xs text-muted-foreground">{p.category?.sub}</p>
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <p className="text-sm font-semibold font-sans text-secondary">{formatNaira(p.price)}</p>
                      {p.originalPrice ? (
                        <p className="text-xs text-muted-foreground line-through">{formatNaira(p.originalPrice)}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <AvailabilityTags product={p} />
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-4 py-4 lg:px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewProduct(p)}
                          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-secondary"
                          title="View"
                          aria-label={`View ${p.name}`}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/products/${p._id}/edit`)}
                          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                          title="Edit"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          title="Delete"
                          aria-label={`Delete ${p.name}`}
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
          itemCount={products.length}
          filtered={hasFilters}
          onPageChange={goToPage}
        />
      </div>

      <ProductViewDrawer product={viewProduct} onClose={() => setViewProduct(null)} />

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
                <h3 className="font-heading text-base font-bold text-secondary">Delete product</h3>
                <p className="text-xs font-sans text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mb-6 text-sm font-sans text-secondary">
              Delete <span className="font-semibold">&ldquo;{deleteTarget.name}&rdquo;</span>?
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
