"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Trash2, ChevronLeft, ChevronRight, Loader2, AlertTriangle, Globe } from "lucide-react";
import { toast } from "react-toastify";
import { fetchOrders, deleteOrder, type Order } from "../../../../lib/api/orders";

import OrderViewDrawer from "../../../../components/admin/OrderViewDrawer";

const LIMIT = 15;

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending:    "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  shipped:    "bg-purple-50 text-purple-700 border-purple-200",
  delivered:  "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled:  "bg-red-50 text-red-600 border-red-200",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  pending:  "bg-amber-50 text-amber-700 border-amber-200",
  paid:     "bg-emerald-50 text-emerald-700 border-emerald-200",
  failed:   "bg-red-50 text-red-600 border-red-200",
  refunded: "bg-gray-100 text-gray-500 border-gray-200",
};

export default function AdminOrdersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-orders", page, statusFilter, paymentFilter],
    queryFn: () =>
      fetchOrders({
        page,
        limit: LIMIT,
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order deleted");
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Delete failed");
      setDeleteTarget(null);
    },
  });

  const orders = data?.orders ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  function shortOrderNumber(orderNumber: string) {
    return orderNumber;
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-secondary">Orders</h1>
        <p className="text-sm text-muted-foreground font-sans mt-0.5">
          {total} order{total !== 1 ? "s" : ""} total
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-6">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        >
          <option value="">All Statuses</option>
          {["pending", "processing", "shipped", "delivered", "cancelled"].map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
          className="h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        >
          <option value="">All Payments</option>
          {["pending", "paid", "failed", "refunded"].map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>

        {(statusFilter || paymentFilter) && (
          <button
            onClick={() => { setStatusFilter(""); setPaymentFilter(""); setPage(1); }}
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
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Order</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Items</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Total</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Status</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Delivery</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Payment</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Date</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-muted-foreground uppercase tracking-widest">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={8} className="py-20 text-center">
                  <Loader2 size={28} className="animate-spin text-primary mx-auto" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={8} className="py-16 text-center">
                  <p className="text-sm text-muted-foreground font-sans">Failed to load orders.</p>
                </td>
              </tr>
            )}
            {!isLoading && !isError && orders.length === 0 && (
              <tr>
                <td colSpan={8} className="py-20 text-center">
                  <p className="text-sm text-muted-foreground font-sans">No orders found.</p>
                </td>
              </tr>
            )}
            {orders.map((o) => (
              <tr
                key={o._id}
                className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
              >
                {/* Order Number */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary font-mono">
                    {shortOrderNumber(o.orderNumber)}
                  </p>
                  <p className="text-[11px] text-muted-foreground font-sans mt-0.5">
                    {o.items.length} item{o.items.length !== 1 ? "s" : ""}
                  </p>
                </td>

                {/* Items preview */}
                <td className="px-5 py-4">
                  <div className="flex -space-x-2">
                    {o.items.slice(0, 3).map((item, i) => (
                      <div
                        key={i}
                        className="w-8 h-8 rounded-md border-2 border-white overflow-hidden bg-muted flex-shrink-0"
                      >
                        {item.productSnapshot?.mainImage ? (
                          <img
                            src={item.productSnapshot.mainImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted" />
                        )}
                      </div>
                    ))}
                    {o.items.length > 3 && (
                      <div className="w-8 h-8 rounded-md border-2 border-white bg-muted flex items-center justify-center">
                        <span className="text-[10px] text-muted-foreground font-sans">+{o.items.length - 3}</span>
                      </div>
                    )}
                  </div>
                </td>

                {/* Total */}
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold font-sans text-secondary">
                    ₦{o.totalPrice.toLocaleString()}
                  </p>
                  {o.discount ? (
                    <p className="text-[11px] text-emerald-600 font-sans">
                      −₦{o.discount.toLocaleString()} off
                    </p>
                  ) : null}
                </td>

                {/* Order status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${
                      ORDER_STATUS_STYLES[o.orderStatus] ?? ORDER_STATUS_STYLES.pending
                    }`}
                  >
                    {o.orderStatus}
                  </span>
                </td>

                {/* Delivery */}
                <td className="px-5 py-4">
                  {o.deliveryMode ? (
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-sans text-secondary capitalize">
                        {o.deliveryMode === "international" && <Globe size={11} className="text-blue-500" />}
                        {o.deliveryMode.replace(/_/g, " ")}
                      </span>
                      {o.shippingFeePending && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-sans bg-amber-50 text-amber-700 border border-amber-200 w-fit">
                          Fee pending
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </td>

                {/* Payment status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${
                      PAYMENT_STATUS_STYLES[o.paymentStatus] ?? PAYMENT_STATUS_STYLES.pending
                    }`}
                  >
                    {o.paymentStatus}
                  </span>
                </td>

                {/* Date */}
                <td className="px-5 py-4">
                  <p className="text-sm font-sans text-secondary">
                    {o.createdAt
                      ? new Date(o.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </p>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setViewOrder(o)}
                      className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-secondary hover:bg-muted transition-colors"
                      title="View"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(o)}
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
      <OrderViewDrawer
        order={viewOrder}
        onClose={() => setViewOrder(null)}
        onUpdated={(updated: Order) => {
          setViewOrder(updated);
          // Patch the order in the cache immediately so the table row reflects the change
          // without waiting for a full refetch
          qc.setQueryData(
            ["admin-orders", page, statusFilter, paymentFilter],
            (old: any) =>
              old
                ? { ...old, orders: old.orders.map((o: Order) => (o._id === updated._id ? updated : o)) }
                : old
          );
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
                <h3 className="font-heading text-base font-bold text-secondary">Delete Order</h3>
                <p className="text-xs text-muted-foreground font-sans">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm font-sans text-secondary mb-6">
              Delete order{" "}
              <span className="font-semibold font-mono">#{deleteTarget._id.slice(-6).toUpperCase()}</span>?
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
