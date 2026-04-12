"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Package, ArrowLeft, Loader2, Globe, Truck, ChevronLeft, ChevronRight } from "lucide-react";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { fetchMyOrders, type Order } from "../../../../lib/api/orders";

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

function DeliveryLabel({ order }: { order: Order }) {
  if (!order.deliveryMode) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-sans text-muted-foreground capitalize">
      {order.deliveryMode === "international"
        ? <Globe size={11} className="text-blue-400" />
        : <Truck size={11} />}
      {order.deliveryMode.replace(/_/g, " ")}
    </span>
  );
}

const PER_PAGE = 4;

export default function MyOrdersPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useStoreAuth();
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      router.replace("/user-login?redirect=/account/orders");
    }
  }, [authLoading, isLoggedIn, router]);

  const { data: orders, isLoading, isError } = useQuery({
    queryKey: ["my-orders"],
    queryFn: fetchMyOrders,
    enabled: isLoggedIn,
  });

  const totalPages = orders ? Math.ceil(orders.length / PER_PAGE) : 1;
  const paginated = orders ? orders.slice((page - 1) * PER_PAGE, page * PER_PAGE) : [];

  if (authLoading || (!isLoggedIn && !authLoading)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/account"
          className="text-muted-foreground hover:text-secondary transition-colors"
          aria-label="Back to account"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-0.5">
            My Account
          </p>
          <h1 className="font-serif text-2xl lg:text-3xl text-secondary">Order History</h1>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-primary" />
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="py-16 text-center">
          <p className="font-sans text-sm text-muted-foreground">Failed to load orders. Please try again.</p>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && orders?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
            <Package size={28} className="text-secondary/20" />
          </div>
          <div>
            <p className="font-serif text-xl text-secondary/40 mb-1">No orders yet</p>
            <p className="font-sans text-sm text-secondary/30">Your orders will appear here once you shop.</p>
          </div>
          <Link
            href="/products"
            className="px-7 py-3 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors rounded-sm"
          >
            Shop Now
          </Link>
        </div>
      )}

      {/* Order list */}
      {!isLoading && !isError && orders && orders.length > 0 && (
        <>
          <div className="space-y-4">
            {paginated.map((order) => {
              const itemsSubtitle =
                order.items
                  .slice(0, 2)
                  .map((i) => i.productSnapshot?.name ?? "Product")
                  .join(", ") +
                (order.items.length > 2 ? ` +${order.items.length - 2} more` : "");

              return (
                <div
                  key={order._id}
                  className="bg-white border border-border rounded-xl p-5 flex gap-4"
                >
                  {/* Thumbnail stack */}
                  <div className="flex -space-x-3 flex-shrink-0 self-start mt-1">
                    {order.items.slice(0, 2).map((item, i) => (
                      <div
                        key={i}
                        className="w-12 h-14 rounded-md border-2 border-white overflow-hidden bg-muted flex-shrink-0"
                      >
                        {item.productSnapshot?.mainImage ? (
                          <img
                            src={item.productSnapshot.mainImage}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center">
                            <Package size={14} className="text-muted-foreground/30" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="font-mono text-xs font-semibold text-secondary">
                          {order.orderNumber}
                        </p>
                        <p className="font-sans text-[11px] text-muted-foreground mt-0.5 truncate max-w-xs">
                          {itemsSubtitle}
                        </p>
                      </div>
                      <p className="font-sans text-sm font-bold text-secondary flex-shrink-0">
                        ₦{order.totalPrice.toLocaleString()}
                      </p>
                    </div>

                    {/* Badges row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-sans border capitalize ${
                          ORDER_STATUS_STYLES[order.orderStatus] ?? ORDER_STATUS_STYLES.pending
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-sans border capitalize ${
                          PAYMENT_STATUS_STYLES[order.paymentStatus] ?? PAYMENT_STATUS_STYLES.pending
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                      {order.shippingFeePending && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold font-sans bg-amber-50 text-amber-700 border border-amber-200">
                          Shipping quote pending
                        </span>
                      )}
                      <DeliveryLabel order={order} />
                    </div>

                    {/* Date */}
                    {order.createdAt && (
                      <p className="font-sans text-[10px] text-muted-foreground mt-2">
                        {new Date(order.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <p className="font-sans text-xs text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 flex items-center justify-center rounded-md border border-border text-secondary hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded-md border border-border text-secondary hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
