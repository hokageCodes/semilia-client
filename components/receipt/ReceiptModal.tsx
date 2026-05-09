"use client";
import { useRef, useState } from "react";
import { Download, FileImage, FileText, X, Loader2 } from "lucide-react";
import type { Order } from "../../lib/api/orders";

/** Defensive escape for strings embedded in generated HTML (order numbers, etc.). */
function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Receipt document (all inline styles — JSX text nodes; innerHTML clone is app-generated only) ──────
export function ReceiptDocument({ order, reference }: { order: Order; reference?: string | null }) {
  const date = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = order.shippingFee ?? 0;
  const discount = order.discount ?? 0;
  const addr = order.shippingAddress;

  return (
    <div
      id="semilia-receipt-doc"
      style={{
        fontFamily: "'Helvetica Neue', Arial, sans-serif",
        background: "#ffffff",
        color: "#2c1e12",
        width: "100%",
        maxWidth: 560,
        margin: "0 auto",
        padding: "0",
      }}
    >
      {/* ── Brand Header ── */}
      <div
        style={{
          background: "#2c1e12",
          padding: "36px 40px 28px",
          textAlign: "center",
          borderBottom: "2px solid #C8B560",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://semilia-client.vercel.app/semilia-logo-nobg.png"
          alt="SEMILIA"
          style={{ display: "inline-block", width: 120, height: "auto", maxWidth: 120 }}
        />
        <p
          style={{
            fontSize: 9,
            color: "#C8B560",
            letterSpacing: 4,
            textTransform: "uppercase",
            fontWeight: 700,
            margin: "10px 0 0",
            fontFamily: "Arial, sans-serif",
          }}
        >
          Contemporary African Fashion
        </p>
      </div>

      {/* ── Receipt title strip ── */}
      <div
        style={{
          background: "#f9f4ee",
          padding: "14px 40px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #e8ddd4",
        }}
      >
        <div>
          <p style={{ fontSize: 9, color: "#bfae9e", textTransform: "uppercase", letterSpacing: 3, margin: 0 }}>
            Order Receipt
          </p>
          <p style={{ fontSize: 13, color: "#2c1e12", fontFamily: "monospace", fontWeight: 700, margin: "3px 0 0" }}>
            Order ID: {order.orderNumber}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 9, color: "#bfae9e", textTransform: "uppercase", letterSpacing: 3, margin: 0 }}>
            Date
          </p>
          <p style={{ fontSize: 12, color: "#2c1e12", margin: "3px 0 0" }}>{date}</p>
        </div>
      </div>

      {/* ── Paid badge ── */}
      {order.paymentStatus === "paid" && (
        <div style={{ padding: "16px 40px 0" }}>
          <span
            style={{
              display: "inline-block",
              background: "#d1fae5",
              color: "#065f46",
              border: "1px solid #a7f3d0",
              borderRadius: 20,
              padding: "4px 14px",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            ✓ Payment Confirmed
          </span>
        </div>
      )}

      {/* ── Body padding wrapper ── */}
      <div style={{ padding: "24px 40px 40px" }}>

        {/* Payment reference */}
        {reference && (
          <div
            style={{
              background: "#f9f4ee",
              border: "1px solid #e8ddd4",
              borderRadius: 8,
              padding: "12px 16px",
              marginBottom: 28,
            }}
          >
            <p style={{ fontSize: 9, color: "#bfae9e", textTransform: "uppercase", letterSpacing: 3, margin: "0 0 4px" }}>
              Payment Reference
            </p>
            <p style={{ fontSize: 13, fontFamily: "monospace", fontWeight: 700, color: "#2c1e12", margin: 0 }}>
              {reference}
            </p>
          </div>
        )}

        {/* ── Items ── */}
        <div style={{ marginBottom: 28 }}>
          <p
            style={{
              fontSize: 9,
              color: "#bfae9e",
              textTransform: "uppercase",
              letterSpacing: 3,
              margin: "0 0 16px",
              paddingBottom: 8,
              borderBottom: "1px solid #e8ddd4",
            }}
          >
            Items Ordered ({order.items.length})
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {order.items.map((item, i) => {
              const name = item.productSnapshot?.name ?? "Product";
              const variantLabel = item.variant
                ? Object.values(item.variant).filter(Boolean).join(" · ")
                : null;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 16,
                    paddingBottom: 14,
                    borderBottom: i < order.items.length - 1 ? "1px solid #f0e8e0" : "none",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, color: "#2c1e12", fontWeight: 600, margin: 0 }}>{name}</p>
                    {variantLabel && (
                      <p style={{ fontSize: 10, color: "#bfae9e", margin: "3px 0 0" }}>{variantLabel}</p>
                    )}
                    <p style={{ fontSize: 10, color: "#bfae9e", margin: "2px 0 0" }}>Qty: {item.quantity}</p>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#2c1e12", flexShrink: 0, margin: 0 }}>
                    ₦{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Totals ── */}
        <div
          style={{
            background: "#f9f4ee",
            borderRadius: 8,
            padding: "16px 20px",
            marginBottom: 28,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9a8678" }}>
              <span>Subtotal</span>
              <span>₦{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#059669" }}>
                <span>Discount</span>
                <span>−₦{discount.toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9a8678" }}>
              <span>Shipping</span>
              <span>
                {order.shippingFeePending ? "To be confirmed" : shipping === 0 ? "—" : `₦${shipping.toLocaleString()}`}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: 15,
                color: "#2c1e12",
                paddingTop: 10,
                marginTop: 4,
                borderTop: "1px solid #e8ddd4",
              }}
            >
              <span>Total Paid</span>
              <span>₦{order.totalPrice.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* ── Shipping address ── */}
        {addr && (
          <div style={{ marginBottom: 28 }}>
            <p
              style={{
                fontSize: 9,
                color: "#bfae9e",
                textTransform: "uppercase",
                letterSpacing: 3,
                margin: "0 0 10px",
              }}
            >
              Ship To
            </p>
            <div
              style={{
                fontSize: 12,
                color: "#2c1e12",
                lineHeight: 1.7,
                background: "#f9f4ee",
                borderRadius: 8,
                padding: "12px 16px",
              }}
            >
              {addr.fullName && <p style={{ fontWeight: 600, margin: 0 }}>{addr.fullName}</p>}
              {addr.phone && <p style={{ margin: 0 }}>{addr.phone}</p>}
              {addr.address && <p style={{ margin: 0 }}>{addr.address}</p>}
              {(addr.city || addr.state) && (
                <p style={{ margin: 0 }}>{[addr.city, addr.state].filter(Boolean).join(", ")}</p>
              )}
              {(addr as any).country && <p style={{ margin: 0 }}>{(addr as any).country}</p>}
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <div
          style={{
            borderTop: "1px solid #e8ddd4",
            paddingTop: 24,
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 11, color: "#bfae9e", margin: "0 0 10px", lineHeight: 1.6 }}>
            Thank you for shopping with us. For exchanges or returns,
            <br />
            please contact us within 7 days of delivery.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 20,
              fontSize: 9,
              color: "#c4b5a5",
              textTransform: "uppercase",
              letterSpacing: 2,
              margin: "0 0 16px",
            }}
          >
            <span>IG @semilia.tgf</span>
            <span>·</span>
            <span>tailorgirlfashion@gmail.com</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://semilia-client.vercel.app/semilia-logo-nobg.png"
            alt="SEMILIA"
            style={{ display: "inline-block", width: 80, height: "auto", maxWidth: 80, opacity: 0.18 }}
          />
        </div>
      </div>
    </div>
  );
}

// ── Receipt Modal ─────────────────────────────────────────────────────────────
export function ReceiptModal({
  order,
  reference,
  onClose,
}: {
  order: Order;
  reference?: string | null;
  onClose: () => void;
}) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState<"pdf" | "image" | null>(null);

  // ── PDF: serialize innerHTML into a self-contained HTML blob (receipt subtree is React-rendered only; no user HTML) ──────────────
  const handlePDF = () => {
    const content = receiptRef.current?.innerHTML;
    if (!content) return;
    const safeTitle = escapeHtml(order.orderNumber);
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Semilia Receipt — ${safeTitle}</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { background: #fff; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
    </style>
  </head>
  <body>${content}</body>
</html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    setTimeout(() => {
      win?.print();
      URL.revokeObjectURL(url);
    }, 600);
  };

  // ── Image: html2canvas → PNG download ─────────────────────────────────────
  const handleImage = async () => {
    if (!receiptRef.current) return;
    setDownloading("image");
    try {
      // Dynamic import — only loads when user clicks Image
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(receiptRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `semilia-receipt-${order.orderNumber}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-xl shadow-2xl flex flex-col max-h-[95vh]">

        {/* Modal toolbar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <div>
            <p className="font-sans text-xs font-bold text-secondary">Receipt</p>
            <p className="font-sans text-[10px] text-secondary/40 font-mono">{order.orderNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            {/* PDF button */}
            <button
              onClick={handlePDF}
              disabled={!!downloading}
              className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-border font-sans text-[10px] font-bold uppercase tracking-wider text-secondary/70 hover:bg-muted hover:text-secondary transition-colors disabled:opacity-50"
            >
              <FileText size={12} />
              PDF
            </button>
            {/* Image button */}
            <button
              onClick={handleImage}
              disabled={!!downloading}
              className="flex items-center gap-1.5 h-8 px-3 rounded-md border border-primary/40 bg-primary/5 font-sans text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
            >
              {downloading === "image" ? (
                <><Loader2 size={11} className="animate-spin" /> Saving…</>
              ) : (
                <><FileImage size={12} /> Image</>
              )}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-md text-secondary/30 hover:text-secondary hover:bg-muted transition-colors"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Receipt preview */}
        <div className="overflow-y-auto flex-1 bg-[#f0ebe4]">
          <div className="py-6 px-4">
            <div ref={receiptRef} className="shadow-xl rounded-sm overflow-hidden">
              <ReceiptDocument order={order} reference={reference} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
