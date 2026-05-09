"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchOrders } from "../../../../lib/api/orders";
import { fetchProducts } from "../../../../lib/api/products";
import { fetchCustomers } from "../../../../lib/api/customers";
import type { Order } from "../../../../lib/api/orders";
import type { Product } from "../../../../lib/api/products";
import type { Customer } from "../../../../lib/api/customers";

function formatCurrency(amount: number) {
  return amount.toLocaleString("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    async function loadData() {
      setLoading(true);
      try {
        const [ordersRes, productsRes, customersRes] = await Promise.all([
          fetchOrders({ limit: 5 }),
          fetchProducts({ limit: 5 }),
          fetchCustomers({ limit: 5 }),
        ]);
        setOrders(ordersRes.orders || []);
        setProducts(productsRes.products || []);
        setCustomers(customersRes.customers || []);
        setMetrics({
          totalSales: ordersRes.orders?.reduce((sum, o) => sum + (o.totalPrice || 0), 0) || 0,
          totalOrders: ordersRes.total || 0,
          totalProducts: productsRes.total || 0,
          totalCustomers: customersRes.total || 0,
        });
      } catch (e) {
        // handle error
      }
      setLoading(false);
    }
    loadData();
  }, [router]);

  return (
    <div className="py-6 px-2 md:px-6 lg:px-8 w-full">
      <h1 className="font-heading text-3xl font-bold text-secondary mb-1">Dashboard</h1>
      <p className="text-sm text-muted-foreground font-sans mb-6">Welcome back to Semilia Luxury Admin.</p>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <MetricCard label="Total Sales" value={formatCurrency(metrics.totalSales)} color="emerald" />
        <MetricCard label="Orders" value={metrics.totalOrders} color="blue" />
        <MetricCard label="Products" value={metrics.totalProducts} color="amber" />
        <MetricCard label="Customers" value={metrics.totalCustomers} color="fuchsia" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-border p-4">
          <h2 className="font-heading text-lg font-bold mb-3">Recent Orders</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="text-left font-semibold pb-1">Order #</th>
                  <th className="text-left font-semibold pb-1">Customer</th>
                  <th className="text-left font-semibold pb-1">Total</th>
                  <th className="text-left font-semibold pb-1">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-t border-border">
                    <td className="py-2 font-mono">{order.orderNumber}</td>
                    <td>{order.shippingAddress?.fullName || order.guestEmail || "-"}</td>
                    <td>{formatCurrency(order.totalPrice)}</td>
                    <td>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${
                        order.orderStatus === "delivered"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : order.orderStatus === "processing"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : order.orderStatus === "pending"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-gray-100 text-gray-500 border-gray-200"
                      }`}>{order.orderStatus}</span>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">No recent orders.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Customers */}
        <div className="bg-white rounded-xl border border-border p-4">
          <h2 className="font-heading text-lg font-bold mb-3">Recent Customers</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="text-left font-semibold pb-1">Name</th>
                  <th className="text-left font-semibold pb-1">Email</th>
                  <th className="text-left font-semibold pb-1">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id} className="border-t border-border">
                    <td className="py-2">{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "-"}</td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr><td colSpan={3} className="py-4 text-center text-muted-foreground">No recent customers.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Sold out — not accepting pre-orders */}
      <div className="bg-white rounded-xl border border-border p-4 mt-8">
        <h2 className="font-heading text-lg font-bold mb-3">Sold out (no pre-order)</h2>
        <p className="text-xs text-muted-foreground font-sans mb-3">
          These listings show a sold-out state and do not allow checkout until you enable pre-order or clear sold out.
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-muted-foreground">
                <th className="text-left font-semibold pb-1">Product</th>
              </tr>
            </thead>
            <tbody>
              {products.filter((p) => p.soldOut && !p.preorderAvailable).map((p) => (
                <tr key={p._id} className="border-t border-border">
                  <td className="py-2">{p.name}</td>
                </tr>
              ))}
              {products.filter((p) => p.soldOut && !p.preorderAvailable).length === 0 && (
                <tr><td className="py-4 text-center text-muted-foreground">None — all sold-out products accept pre-order or are available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-white/60 flex items-center justify-center z-50">
          <span className="text-muted-foreground font-semibold">Loading...</span>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, color }) {
  const colorMap = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    fuchsia: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  };
  return (
    <div className={`rounded-xl border font-heading text-lg font-bold flex flex-col items-center py-6 ${colorMap[color]}`}>
      <span className="text-xs font-sans font-semibold mb-1 text-muted-foreground uppercase tracking-widest">{label}</span>
      <span className="text-2xl font-bold">{value}</span>
    </div>
  );
}
