"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, Upload, Loader2, X, GripVertical } from "lucide-react";
import Image from "next/image";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  createProduct,
  updateProduct,
  uploadProductImage,
  type Product,
  type ProductPayload,
  type ProductImage,
  type Variant,
} from "../../lib/api/products";

const MAIN_CATEGORIES = ["Women", "Men", "Accessories", "Kids"] as const;
const STATUSES = ["active", "inactive", "draft", "archived"] as const;

type CategoryMain = (typeof MAIN_CATEGORIES)[number];

interface FormState {
  name: string;
  slug: string;
  description: string;
  brand: string;
  price: string;
  originalPrice: string;
  soldOut: boolean;
  preorderAvailable: boolean;
  categoryMain: CategoryMain;
  categorySub: string;
  status: "active" | "inactive" | "draft" | "archived";
  isFeatured: boolean;
  tags: string;
  images: ProductImage[];
  variants: Variant[];
  metaTitle: string;
  metaDescription: string;
}

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const defaultState: FormState = {
  name: "",
  slug: "",
  description: "",
  brand: "",
  price: "0",
  originalPrice: "0",
  soldOut: false,
  preorderAvailable: false,
  categoryMain: "Women",
  categorySub: "",
  status: "active",
  isFeatured: false,
  tags: "",
  images: [],
  variants: [],
  metaTitle: "",
  metaDescription: "",
};

function productToForm(p: Product): FormState {
  return {
    name: p.name ?? "",
    slug: p.slug ?? toSlug(p.name ?? ""),
    description: p.description ?? "",
    brand: p.brand ?? "",
    price: typeof p.price === "number" ? String(p.price) : "0",
    originalPrice: typeof p.originalPrice === "number" ? String(p.originalPrice) : "0",
    soldOut: !!p.soldOut,
    preorderAvailable: !!p.preorderAvailable,
    categoryMain: p.category?.main ?? "Women",
    categorySub: p.category?.sub ?? "",
    status: p.status ?? "active",
    isFeatured: p.isFeatured ?? false,
    tags: Array.isArray(p.tags) ? p.tags.join(", ") : "",
    images: Array.isArray(p.images) ? p.images : [],
    variants: Array.isArray(p.variants)
      ? p.variants.map((v) => ({
          ...v,
          options: (v.options ?? []).map((o) => ({ value: o.value })),
        }))
      : [],
    metaTitle: p.metaTitle ?? "",
    metaDescription: p.metaDescription ?? "",
  };
}

interface Props {
  product?: Product | null;
}

export default function ProductFormPage({ product }: Props) {
  const router = useRouter();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(product ? productToForm(product) : defaultState);
  const [slugManual, setSlugManual] = useState(!!product);
  const [uploading, setUploading] = useState(false);

  // Auto-generate slug from name
  useEffect(() => {
    if (!slugManual) {
      setForm((f) => ({ ...f, slug: toSlug(f.name) }));
    }
  }, [form.name, slugManual]);

  const mutation = useMutation({
    mutationFn: (payload: ProductPayload) =>
      product ? updateProduct(product._id, payload) : createProduct(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success(product ? "Product updated" : "Product published");
      router.push("/admin/products");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    },
  });

  function set<K extends keyof FormState>(key: K, val: FormState[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function buildPayload(): ProductPayload {
    // Parse and validate numbers
    const price = parseFloat(form.price);
    const originalPrice = form.originalPrice ? parseFloat(form.originalPrice) : undefined;
    return {
      name: form.name?.trim() || "Unnamed Product",
      slug: form.slug || toSlug(form.name || "Unnamed Product"),
      description: form.description?.trim() || undefined,
      brand: form.brand?.trim() || undefined,
      price: isNaN(price) ? 0 : Math.round(price),
      originalPrice: originalPrice && !isNaN(originalPrice) ? Math.round(originalPrice) : undefined,
      soldOut: form.soldOut,
      preorderAvailable: form.preorderAvailable,
      category: {
        main: form.categoryMain || "Women",
        sub: form.categorySub?.trim() || "General",
      },
      status: form.status || "active",
      isFeatured: !!form.isFeatured,
      tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      images: Array.isArray(form.images) ? form.images : [],
      mainImage: Array.isArray(form.images) && form.images[0]?.url ? form.images[0].url : "",
      variants: Array.isArray(form.variants)
        ? form.variants.map((v) => ({
            name: v.name,
            required: v.required,
            options: v.options.map((o) => ({ value: o.value })),
          }))
        : [],
      metaTitle: form.metaTitle?.trim() || undefined,
      metaDescription: form.metaDescription?.trim() || undefined,
    };
  }

  function handlePublish() {
    if (!form.name.trim()) return toast.error("Product name is required");
    const price = parseFloat(form.price);
    if (isNaN(price) || price <= 0) return toast.error("Price must be a positive number");
    if (!form.categorySub.trim()) return toast.error("Sub-category is required");
    mutation.mutate(buildPayload());
  }

  // Image upload
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded: ProductImage[] = [];
      for (const file of files) {
        const img = await uploadProductImage(file);
        uploaded.push(img);
      }
      set("images", [...form.images, ...uploaded]);
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeImage(i: number) {
    set("images", form.images.filter((_, idx) => idx !== i));
  }

  // Variants
  function addVariant() {
    set("variants", [
      ...form.variants,
      { name: "", options: [{ value: "" }] },
    ]);
  }

  function updateVariantName(vi: number, name: string) {
    set(
      "variants",
      form.variants.map((v, i) => (i === vi ? { ...v, name } : v))
    );
  }

  function addOption(vi: number) {
    set(
      "variants",
      form.variants.map((v, i) =>
        i === vi ? { ...v, options: [...v.options, { value: "" }] } : v
      )
    );
  }

  function updateOption(vi: number, oi: number, val: string) {
    set(
      "variants",
      form.variants.map((v, i) =>
        i === vi
          ? {
              ...v,
              options: v.options.map((o, j) => (j === oi ? { ...o, value: val } : o)),
            }
          : v
      )
    );
  }

  function removeOption(vi: number, oi: number) {
    set(
      "variants",
      form.variants.map((v, i) =>
        i === vi ? { ...v, options: v.options.filter((_, j) => j !== oi) } : v
      )
    );
  }

  function removeVariant(vi: number) {
    set("variants", form.variants.filter((_, i) => i !== vi));
  }

  const isPending = mutation.status === "pending";

  return (
    <div className="w-full min-w-0">
      {/* Top bar */}
      <div className="sticky top-0 z-20 -mx-2 border-b border-border bg-white/95 px-2 py-3 backdrop-blur-sm sm:static sm:mx-0 sm:rounded-xl sm:border sm:bg-white sm:px-4 sm:py-4 sm:shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Link
              href="/admin/products"
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-secondary sm:h-auto sm:w-auto sm:border-0"
              aria-label="Back to products"
            >
              <ArrowLeft size={16} className="sm:hidden" />
              <span className="hidden items-center gap-1.5 text-xs font-sans text-muted-foreground transition-colors hover:text-secondary sm:flex">
                <ArrowLeft size={13} />
                Back
              </span>
            </Link>
            <h1 className="truncate font-heading text-lg font-bold text-secondary sm:text-xl">
              {product ? "Edit product" : "Add product"}
            </h1>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Link
              href="/admin/products"
              className="flex flex-1 items-center justify-center rounded-md border border-border px-3 py-2 text-center text-sm font-semibold font-sans text-secondary transition-colors hover:bg-muted sm:flex-none sm:px-4"
            >
              Discard
            </Link>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPending}
              className="flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold font-sans text-secondary shadow-gold transition-colors hover:bg-primary-dark disabled:opacity-60 sm:flex-none sm:px-5"
            >
              {isPending && <Loader2 size={14} className="animate-spin" />}
              {product ? "Save" : "Publish"}
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mt-6 grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">

          {/* General Information */}
          <Card title="General Information">
            <Field label="Product Name">
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Organic Silk Night Gown"
                className={inputCls}
              />
            </Field>

            <Field label="URL Slug">
              <p className="mb-1 text-[10px] font-sans text-muted-foreground sm:hidden">semilia.com/p/</p>
              <div className="flex min-w-0 flex-col overflow-hidden rounded-md border border-border transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40 sm:flex-row sm:items-center">
                <span className="hidden h-9 items-center border-r border-border bg-muted px-3 text-xs font-sans text-muted-foreground sm:flex sm:whitespace-nowrap">
                  semilia.com/p/
                </span>
                <input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManual(true);
                    set("slug", e.target.value);
                  }}
                  className="min-w-0 flex-1 bg-white px-3 py-2.5 text-sm font-sans text-secondary focus:outline-none sm:h-9 sm:py-0"
                />
              </div>
            </Field>

            <Field label="Description">
              <div className="border border-border rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-primary/40 focus-within:border-primary transition">
                {/* Simple toolbar */}
                <div className="flex items-center gap-1 px-3 py-2 border-b border-border bg-muted/30">
                  {["B", "I"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="w-7 h-7 flex items-center justify-center rounded text-xs font-bold font-sans text-secondary hover:bg-muted transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                  <div className="w-px h-4 bg-border mx-1" />
                  <button type="button" className="w-7 h-7 flex items-center justify-center rounded text-xs font-sans text-secondary hover:bg-muted transition-colors">
                    ≡
                  </button>
                  <button type="button" className="w-7 h-7 flex items-center justify-center rounded text-xs font-sans text-secondary hover:bg-muted transition-colors">
                    🔗
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Describe the craftsmanship and materials..."
                  className="w-full px-3 py-3 text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none resize-none bg-white"
                />
              </div>
            </Field>

            <Field label="Brand">
              <input
                value={form.brand}
                onChange={(e) => set("brand", e.target.value)}
                placeholder="e.g. Semilia"
                className={inputCls}
              />
            </Field>
          </Card>

          {/* Product Variants */}
          <Card
            title="Product Variants"
            action={
              <button
                type="button"
                onClick={addVariant}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
              >
                <Plus size={13} /> Add Options
              </button>
            }
          >
            {form.variants.length === 0 ? (
              <p className="text-sm text-muted-foreground font-sans py-2">
                No variants yet. Click "+ Add Options" to add sizes, colors, etc.
              </p>
            ) : (
              <div className="space-y-5">
                {form.variants.map((variant, vi) => (
                  <div key={vi}>
                    {/* Variant name row */}
                    <div className="flex items-center gap-3 mb-3">
                      <GripVertical size={14} className="text-muted-foreground flex-shrink-0" />
                      <input
                        value={variant.name}
                        onChange={(e) => updateVariantName(vi, e.target.value)}
                        placeholder="Variant name (e.g. Size/Color)"
                        className={inputCls + " flex-1"}
                      />
                      <button
                        type="button"
                        onClick={() => removeVariant(vi)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="space-y-2 rounded-md border border-border p-3">
                      {variant.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <input
                            value={opt.value}
                            onChange={(e) => updateOption(vi, oi, e.target.value)}
                            placeholder="e.g. Black / Small"
                            className="min-w-0 flex-1 rounded-md border border-border bg-white px-3 py-2 text-sm font-sans text-secondary transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                          />
                          {variant.options.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeOption(vi, oi)}
                              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              aria-label="Remove option"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addOption(vi)}
                        className="flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary-dark"
                      >
                        <Plus size={12} /> Add option
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Visibility & Search */}
          <Card title="Visibility & Search">
            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm font-semibold font-sans text-secondary">Online Store</p>
                <p className="text-xs text-muted-foreground font-sans mt-0.5">Publish this product to your online storefront</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  set("status", form.status === "active" ? "inactive" : "active")
                }
                className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
                  form.status === "active" ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                    form.status === "active" ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <Field label="SEO Title">
                <input
                  value={form.metaTitle}
                  onChange={(e) => set("metaTitle", e.target.value)}
                  placeholder="Title for Google search"
                  className={inputCls}
                />
              </Field>
              <Field label="SEO Description">
                <input
                  value={form.metaDescription}
                  onChange={(e) => set("metaDescription", e.target.value)}
                  placeholder="Summary for Google search"
                  className={inputCls}
                />
              </Field>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-1">

          {/* Pricing */}
          <Card title="Pricing">
            <Field label="Base Price">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-sans">₦</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder="0"
                  className={inputCls + " pl-7"}
                />
              </div>
            </Field>

            <Field label="Compare-at Price">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-sans">₦</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={form.originalPrice}
                  onChange={(e) => set("originalPrice", e.target.value)}
                  placeholder="0"
                  className={inputCls + " pl-7"}
                />
              </div>
            </Field>

            <div className="space-y-3 pt-2 border-t border-border">
              <p className="text-xs font-semibold font-sans text-secondary">Storefront availability</p>
              <div className="flex items-start gap-3">
                <input
                  id="soldOut"
                  type="checkbox"
                  checked={form.soldOut}
                  onChange={(e) => set("soldOut", e.target.checked)}
                  className="w-4 h-4 accent-primary rounded mt-0.5"
                />
                <div>
                  <label htmlFor="soldOut" className="text-sm font-semibold font-sans text-secondary cursor-pointer">
                    Mark as sold out
                  </label>
                  <p className="text-[10px] text-muted-foreground font-sans mt-0.5">
                    Shows a sold-out banner. Customers cannot buy unless pre-order is enabled below.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <input
                  id="preorder"
                  type="checkbox"
                  checked={form.preorderAvailable}
                  onChange={(e) => set("preorderAvailable", e.target.checked)}
                  className="w-4 h-4 accent-primary rounded mt-0.5"
                />
                <div>
                  <label htmlFor="preorder" className="text-sm font-semibold font-sans text-secondary cursor-pointer">
                    Available for pre-order
                  </label>
                  <p className="text-[10px] text-muted-foreground font-sans mt-0.5">
                    Allows checkout (orders are tagged as pre-order). Use with sold out for waitlist-style drops, or alone for &quot;made to order&quot; pieces.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input
                id="featured"
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => set("isFeatured", e.target.checked)}
                className="w-4 h-4 accent-primary rounded"
              />
              <div>
                <label htmlFor="featured" className="text-sm font-semibold font-sans text-secondary cursor-pointer">
                  Featured Product
                </label>
                <p className="text-[10px] text-muted-foreground font-sans">Display on home page</p>
              </div>
            </div>
          </Card>

          {/* Organization */}
          <Card title="Organization">
            <Field label="Category">
              <select
                value={form.categoryMain}
                onChange={(e) => set("categoryMain", e.target.value as CategoryMain)}
                className={inputCls}
              >
                <option value="" disabled>Select Category</option>
                {MAIN_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>

            <Field label="Sub-category">
              <input
                value={form.categorySub}
                onChange={(e) => set("categorySub", e.target.value)}
                placeholder="e.g. Evening Wear"
                className={inputCls}
              />
            </Field>

            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value as any)}
                className={inputCls}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">{s}</option>
                ))}
              </select>
            </Field>

            <Field label="Tags">
              <input
                value={form.tags}
                onChange={(e) => set("tags", e.target.value)}
                placeholder="silk, organic, new-arrival..."
                className={inputCls}
              />
              <p className="text-[10px] text-muted-foreground font-sans mt-1">Separate with commas</p>
            </Field>
          </Card>

          {/* Media */}
          <Card title="Media" action={<span className="text-[10px] text-muted-foreground uppercase tracking-widest font-sans">Max 10 Images</span>}>
            {/* Main image drop zone */}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full border-2 border-dashed border-border rounded-md py-8 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                <>
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                    <Upload size={18} className="text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold font-sans">Drag main image here</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
                  </div>
                  <span className="mt-1 px-4 py-1.5 rounded border border-border text-xs font-semibold font-sans text-secondary hover:bg-muted transition-colors">
                    Select File
                  </span>
                </>
              )}
            </button>

            {/* Additional images grid */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {form.images.map((img, i) => (
                <div
                  key={i}
                  className="group relative aspect-square overflow-hidden rounded-md border border-border bg-muted"
                >
                  <Image src={img.url} alt="" fill className="object-cover" sizes="(max-width: 640px) 50vw, 96px" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <Trash2 size={13} className="text-white" />
                  </button>
                </div>
              ))}
              {form.images.length < 10 && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="flex aspect-square items-center justify-center rounded-md border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                  aria-label="Add image"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
          </Card>
        </div>
      </div>
      <div className="h-6 sm:h-0" aria-hidden />
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────

function Card({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-5 rounded-xl border border-border bg-white p-4 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-base font-bold text-secondary">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full min-w-0 h-10 sm:h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";
