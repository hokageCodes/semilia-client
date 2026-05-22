"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertTriangle,
  Globe,
  Package,
  CreditCard,
  Truck,
} from "lucide-react";
import { toast } from "react-toastify";
import { fetchOrders, deleteOrder, type Order } from "../../../../lib/api/orders";
import OrderViewDrawer from "../../../../components/admin/OrderViewDrawer";

const LIMIT = 10;

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-purple-50 text-purple-700 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-600 border-red-200",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed: "bg-red-50 text-red-600 border-red-200",
  refunded: "bg-gray-100 text-gray-500 border-gray-200",
};

function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatNaira(n: number) {
  return `₦${n.toLocaleString()}`;
}

function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold font-sans capitalize ${
        ORDER_STATUS_STYLES[status] ?? ORDER_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}

function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold font-sans capitalize ${
        PAYMENT_STATUS_STYLES[status] ?? PAYMENT_STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  );
}

function ItemThumbnails({ items }: { items: Order["items"] }) {
  return (
    <div className="flex -space-x-2">
      {items.slice(0, 3).map((item, i) => (
        <div
          key={i}
          className="h-8 w-8 flex-shrink-0 overflow-hidden rounded-md border-2 border-white bg-muted"
        >
          {item.productSnapshot?.mainImage ? (
            <img src={item.productSnapshot.mainImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-muted" />
          )}
        </div>
      ))}
      {items.length > 3 && (
        <div className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-white bg-muted">
          <span className="text-[10px] font-sans text-muted-foreground">+{items.length - 3}</span>
        </div>
      )}
    </div>
  );
}

function OrderCard({
  order,
  onView,
  onDelete,
}: {
  order: Order;
  onView: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm font-semibold text-secondary">{order.orderNumber}</p>
          <p className="mt-0.5 text-xs font-sans text-muted-foreground">
            {order.items.length} item{order.items.length !== 1 ? "s" : ""} · {formatDate(order.createdAt)}
          </p>
        </div>
        <p className="flex-shrink-0 text-sm font-semibold font-sans text-secondary">
          {formatNaira(order.totalPrice)}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <ItemThumbnails items={order.items} />
        {order.deliveryMode && (
          <span className="inline-flex items-center gap-1 text-[11px] font-sans capitalize text-secondary">
            {order.deliveryMode === "international" && <Globe size={11} className="text-blue-500" />}
            {order.deliveryMode.replace(/_/g, " ")}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <OrderStatusBadge status={order.orderStatus} />
        <PaymentStatusBadge status={order.paymentStatus} />
        {order.shippingFeePending && (
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold font-sans text-amber-700">
            Fee pending
          </span>
        )}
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
          aria-label={`Delete order ${order.orderNumber}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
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
            {filtered ? " matching" : ""} order{total !== 1 ? "s" : ""}
            {totalPages > 1 ? (
              <>
                {" "}
                · Page {page} of {totalPages}
              </>
            ) : null}
          </>
        ) : (
          "No orders on this page"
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

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const { data, isLoading, isError, error, isFetching } = useQuery({
    queryKey: ["admin-orders", page, statusFilter, paymentFilter],
    queryFn: () =>
      fetchOrders({
        page,
        limit: LIMIT,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
      }),
    retry: 1,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      if (orders.length <= 1 && page > 1) setPage((p) => p - 1);
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order deleted");
      setDeleteTarget(null);
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setDeleteTarget(null);
    },
  });

  const orders = data?.orders ?? [];
  const filteredTotal = data?.total ?? 0;
  const totalPages = Math.max(
    1,
    data?.totalPages ?? (filteredTotal > 0 ? Math.ceil(filteredTotal / LIMIT) : 1)
  );
  const stats = data?.stats ?? { total: 0, paid: 0, pendingPayment: 0, processing: 0 };
  const hasFilters = Boolean(statusFilter || paymentFilter);
  const errorMessage = error instanceof Error ? error.message : "Failed to load orders.";

  useEffect(() => {
    if (data && page > totalPages) setPage(totalPages);
  }, [data, page, totalPages]);

  function goToPage(next: number) {
    setPage(Math.max(1, Math.min(totalPages, next)));
  }

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">Orders</h1>
        <p className="mt-0.5 text-sm font-sans text-muted-foreground">
          {hasFilters
            ? `${filteredTotal} matching · ${stats.total} total in store`
            : `${stats.total} order${stats.total !== 1 ? "s" : ""} total`}
          {isFetching && !isLoading ? (
            <span className="ml-2 inline-flex items-center gap-1 text-primary">
              <Loader2 size={12} className="animate-spin" />
              Updating…
            </span>
          ) : null}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Package size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">All orders</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-secondary sm:text-2xl">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CreditCard size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Paid</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-emerald-700 sm:text-2xl">{stats.paid}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CreditCard size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Payment pending</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-amber-700 sm:text-2xl">{stats.pendingPayment}</p>
        </div>
        <div className="rounded-xl border border-border bg-white p-3 shadow-card sm:p-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Truck size={14} className="flex-shrink-0" />
            <span className="text-[10px] font-semibold uppercase tracking-wider sm:text-xs">Processing</span>
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-blue-700 sm:text-2xl">{stats.processing}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto"
          aria-label="Filter by order status"
        >
          <option value="">All statuses</option>
          {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 sm:w-auto"
          aria-label="Filter by payment status"
        >
          <option value="">All payments</option>
          {["pending", "paid", "failed", "refunded"].map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setStatusFilter("");
              setPaymentFilter("");
              setPage(1);
            }}
            className="text-xs font-sans text-muted-foreground underline transition-colors hover:text-secondary"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Mobile list */}
      <div className="space-y-3 md:hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary" />
          </div>
        )}
        {isError && !isLoading && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-6 text-center">
            <p className="text-sm font-sans text-destructive">{errorMessage}</p>
          </div>
        )}
        {!isLoading && !isError && orders.length === 0 && (
          <div className="rounded-xl border border-border bg-white py-16 text-center shadow-card">
            <p className="text-sm font-sans text-muted-foreground">
              {hasFilters ? "No orders match your filters." : "No orders found."}
            </p>
          </div>
        )}
        {!isLoading &&
          !isError &&
          orders.map((o) => (
            <OrderCard
              key={o._id}
              order={o}
              onView={() => setViewOrder(o)}
              onDelete={() => setDeleteTarget(o)}
            />
          ))}
        {!isLoading && !isError && filteredTotal > 0 && (
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card">
            <PaginationBar
              page={page}
              totalPages={totalPages}
              total={filteredTotal}
              limit={LIMIT}
              itemCount={orders.length}
              filtered={hasFilters}
              onPageChange={goToPage}
            />
          </div>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-xl border border-border bg-white shadow-card md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Order
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Items
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Total
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Status
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Delivery
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Payment
                </th>
                <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Date
                </th>
                <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground lg:px-5">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <Loader2 size={28} className="mx-auto animate-spin text-primary" />
                  </td>
                </tr>
              )}
              {isError && !isLoading && (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <p className="text-sm font-sans text-destructive">{errorMessage}</p>
                  </td>
                </tr>
              )}
              {!isLoading && !isError && orders.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-20 text-center">
                    <p className="text-sm font-sans text-muted-foreground">
                      {hasFilters ? "No orders match your filters." : "No orders found."}
                    </p>
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                orders.map((o) => (
                    <tr
                      key={o._id}
                      className="border-b border-border transition-colors last:border-0 hover:bg-muted/20"
                    >
                      <td className="px-4 py-4 lg:px-5">
                        <p className="font-mono text-sm font-semibold text-secondary">{o.orderNumber}</p>
                        <p className="mt-0.5 text-[11px] font-sans text-muted-foreground">
                          {o.items.length} item{o.items.length !== 1 ? "s" : ""}
                        </p>
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <ItemThumbnails items={o.items} />
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <p className="text-sm font-semibold font-sans text-secondary">{formatNaira(o.totalPrice)}</p>
                        {o.discount ? (
                          <p className="text-[11px] font-sans text-emerald-600">−{formatNaira(o.discount)} off</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <OrderStatusBadge status={o.orderStatus} />
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        {o.deliveryMode ? (
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex items-center gap-1 text-[11px] font-sans capitalize text-secondary">
                              {o.deliveryMode === "international" && (
                                <Globe size={11} className="text-blue-500" />
                              )}
                              {o.deliveryMode.replace(/_/g, " ")}
                            </span>
                            {o.shippingFeePending && (
                              <span className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold font-sans text-amber-700">
                                Fee pending
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <PaymentStatusBadge status={o.paymentStatus} />
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <p className="text-sm font-sans text-secondary">{formatDate(o.createdAt)}</p>
                      </td>
                      <td className="px-4 py-4 lg:px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewOrder(o)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-secondary"
                            title="View"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(o)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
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

        <PaginationBar
          page={page}
          totalPages={totalPages}
          total={filteredTotal}
          limit={LIMIT}
          itemCount={orders.length}
          filtered={hasFilters}
          onPageChange={goToPage}
        />
      </div>

      <OrderViewDrawer
        order={viewOrder}
        onClose={() => setViewOrder(null)}
        onUpdated={(updated: Order) => {
          setViewOrder(updated);
          qc.setQueryData(
            ["admin-orders", page, statusFilter, paymentFilter],
            (old: { orders: Order[] } | undefined) =>
              old
                ? { ...old, orders: old.orders.map((o) => (o._id === updated._id ? updated : o)) }
                : old
          );
        }}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setDeleteTarget(null)}
            aria-hidden
          />
          <div className="relative z-10 w-full max-w-sm rounded-xl bg-white p-6 shadow-luxury">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle size={18} className="text-destructive" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-secondary">Delete order</h3>
                <p className="text-xs font-sans text-muted-foreground">This action cannot be undone.</p>
              </div>
            </div>
            <p className="mb-6 text-sm font-sans text-secondary">
              Delete order <span className="font-semibold font-mono">{deleteTarget.orderNumber}</span>?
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
