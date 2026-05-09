"use client";
import { X, Pencil, Tag, Package, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Product } from "../../lib/api/products";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  inactive: "bg-gray-100 text-gray-500 border-gray-200",
  draft: "bg-amber-50 text-amber-700 border-amber-200",
  archived: "bg-red-50 text-red-600 border-red-200",
};

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function ProductViewDrawer({ product, onClose }: Props) {
  const router = useRouter();

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative z-10 w-full max-w-md h-screen bg-white shadow-luxury flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <div>
            <h2 className="font-heading text-xl font-bold text-secondary leading-tight">
              {product.name}
            </h2>
            {product.brand && (
              <p className="text-xs text-muted-foreground font-sans mt-0.5">{product.brand}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { onClose(); router.push(`/admin/products/${product._id}/edit`); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold font-sans text-secondary border border-border hover:bg-muted transition-colors"
            >
              <Pencil size={12} />
              Edit
            </button>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-secondary transition-colors ml-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

          {/* Images */}
          {product.images && product.images.length > 0 ? (
            <div>
              {/* Main image */}
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-muted border border-border mb-3">
                <Image
                  src={product.mainImage ?? product.images[0]?.url}
                  alt={product.name}
                  width={400}
                  height={300}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Thumbnails */}
              {product.images.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                  {product.images.map((img, i) => (
                    <div key={i} className="w-14 h-14 rounded-md overflow-hidden border border-border bg-muted flex-shrink-0">
                      <Image src={img.url} alt="" fill className="object-cover" sizes="56px" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full aspect-[4/3] rounded-xl bg-muted border border-border flex items-center justify-center">
              <Package size={40} className="text-muted-foreground/40" />
            </div>
          )}

          {/* Status + Featured */}
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border capitalize ${
                STATUS_STYLES[product.status ?? "active"] ?? STATUS_STYLES.active
              }`}
            >
              {product.status ?? "active"}
            </span>
            {product.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-primary/10 text-primary border-primary/20">
                <Star size={10} fill="currentColor" />
                Featured
              </span>
            )}
          </div>

          {/* Pricing */}
          <Section title="Pricing">
            <Row label="Price">
              <span className="text-sm font-semibold font-sans text-secondary">
                ₦{product.price.toLocaleString()}
              </span>
            </Row>
            {product.originalPrice && (
              <Row label="Compare-at Price">
                <span className="text-sm font-sans text-muted-foreground line-through">
                  ₦{product.originalPrice.toLocaleString()}
                </span>
              </Row>
            )}
            <Row label="Storefront">
              <div className="flex flex-wrap gap-2">
                {product.soldOut && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded border bg-destructive/10 text-destructive border-destructive/20">
                    Sold out
                  </span>
                )}
                {product.preorderAvailable && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded border bg-primary/10 text-primary border-primary/30">
                    Pre-order enabled
                  </span>
                )}
                {!product.soldOut && !product.preorderAvailable && (
                  <span className="text-sm font-sans text-secondary">Available to purchase</span>
                )}
              </div>
            </Row>
          </Section>

          {/* Category */}
          <Section title="Category">
            <Row label="Main">{product.category?.main}</Row>
            <Row label="Sub">{product.category?.sub}</Row>
          </Section>

          {/* Description */}
          {product.description && (
            <Section title="Description">
              <p className="text-sm font-sans text-secondary leading-relaxed whitespace-pre-wrap">
                {product.description}
              </p>
            </Section>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <Section title="Tags">
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans bg-muted text-muted-foreground border border-border"
                  >
                    <Tag size={9} />
                    {tag}
                  </span>
                ))}
              </div>
            </Section>
          )}

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <Section title="Variants">
              <div className="space-y-3">
                {product.variants.map((variant, vi) => (
                  <div key={vi}>
                    <p className="text-xs font-semibold font-sans text-secondary mb-1.5">{variant.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {variant.options.map((opt, oi) => (
                        <span
                          key={oi}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-sans text-secondary bg-muted border border-border"
                        >
                          {(opt as any).value ?? opt}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Meta */}
          <Section title="Details">
            {product.rating !== undefined && (
              <Row label="Rating">{product.rating} / 5 ({product.numReviews ?? 0} reviews)</Row>
            )}
            {product.createdAt && (
              <Row label="Created">
                {new Date(product.createdAt).toLocaleDateString("en-NG", {
                  day: "numeric", month: "short", year: "numeric",
                })}
              </Row>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest mb-3">
        {title}
      </h3>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs font-sans text-muted-foreground flex-shrink-0">{label}</span>
      <span className="text-sm font-sans text-secondary text-right">{children}</span>
    </div>
  );
}
