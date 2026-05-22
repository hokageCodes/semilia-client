"use client";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Plus, Trash2, Upload, Loader2 } from "lucide-react";
import Image from "next/image";
import { toast } from "react-toastify";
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

const empty: ProductPayload = {
  name: "",
  description: "",
  brand: "",
  price: 0,
  originalPrice: undefined,
  soldOut: false,
  preorderAvailable: false,
  category: { main: "Women", sub: "" },
  status: "active",
  isFeatured: false,
  tags: [],
  images: [],
  variants: [],
};

interface Props {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

export default function ProductFormModal({ open, onClose, product }: Props) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ProductPayload>(empty);
  const [tagsInput, setTagsInput] = useState("");
  const [uploading, setUploading] = useState(false);

  // Pre-fill when editing
  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        description: product.description ?? "",
        brand: product.brand ?? "",
        price: product.price,
        originalPrice: product.originalPrice,
        soldOut: !!product.soldOut,
        preorderAvailable: !!product.preorderAvailable,
        category: product.category,
        status: product.status ?? "active",
        isFeatured: product.isFeatured ?? false,
        tags: product.tags ?? [],
        images: product.images ?? [],
        variants: (product.variants ?? []).map((v) => ({
          ...v,
          options: v.options.map((o) => ({ value: o.value })),
        })),
      });
      setTagsInput((product.tags ?? []).join(", "));
    } else {
      setForm(empty);
      setTagsInput("");
    }
  }, [product, open]);

  const saveMutation = useMutation({
    mutationFn: (data: ProductPayload) =>
      product ? updateProduct(product._id, data) : createProduct(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success(product ? "Product updated" : "Product created");
      onClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err.message || "Something went wrong");
    },
  });

  function set<K extends keyof ProductPayload>(key: K, value: ProductPayload[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleTagsBlur() {
    const parsed = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    set("tags", parsed);
  }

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
      set("images", [...(form.images ?? []), ...uploaded]);
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeImage(index: number) {
    set("images", (form.images ?? []).filter((_, i) => i !== index));
  }

  // Variant helpers
  function addVariant() {
    set("variants", [...(form.variants ?? []), { name: "", options: [{ value: "" }] }]);
  }

  function updateVariant(vi: number, key: keyof Variant, value: any) {
    const updated = (form.variants ?? []).map((v, i) =>
      i === vi ? { ...v, [key]: value } : v
    );
    set("variants", updated);
  }

  function removeVariant(vi: number) {
    set("variants", (form.variants ?? []).filter((_, i) => i !== vi));
  }

  function addOption(vi: number) {
    const updated = (form.variants ?? []).map((v, i) =>
      i === vi ? { ...v, options: [...v.options, { value: "" }] } : v
    );
    set("variants", updated);
  }

  function updateOption(vi: number, oi: number, val: string) {
    const updated = (form.variants ?? []).map((v, i) =>
      i === vi
        ? {
            ...v,
            options: v.options.map((o, j) => (j === oi ? { ...o, value: val } : o)),
          }
        : v
    );
    set("variants", updated);
  }

  function removeOption(vi: number, oi: number) {
    const updated = (form.variants ?? []).map((v, i) =>
      i === vi ? { ...v, options: v.options.filter((_, j) => j !== oi) } : v
    );
    set("variants", updated);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: ProductPayload = {
      ...form,
      tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean),
      variants: (form.variants ?? []).map((v) => ({
        name: v.name,
        required: v.required,
        options: v.options.map((o) => ({ value: o.value })),
      })),
    };
    saveMutation.mutate(payload);
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div className="relative z-10 w-full max-w-xl h-screen bg-white shadow-luxury flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <div>
            <h2 className="font-heading text-xl font-bold text-secondary">
              {product ? "Edit Product" : "Add New Product"}
            </h2>
            <p className="text-xs text-muted-foreground font-sans mt-0.5">
              {product ? "Update product details below" : "Fill in the details to create a product"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-secondary transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <form id="product-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

          {/* Basic info */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Basic Info</h3>

            <Field label="Product Name *">
              <input
                required
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Silk Evening Dress"
                className={inputCls}
              />
            </Field>

            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe this product..."
                className={inputCls + " resize-none"}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Brand">
                <input
                  value={form.brand ?? ""}
                  onChange={(e) => set("brand", e.target.value)}
                  placeholder="e.g. Semilia"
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
            </div>

            <div className="flex items-center gap-3">
              <input
                id="featured"
                type="checkbox"
                checked={form.isFeatured ?? false}
                onChange={(e) => set("isFeatured", e.target.checked)}
                className="w-4 h-4 accent-primary rounded"
              />
              <label htmlFor="featured" className="text-sm font-sans text-secondary">
                Mark as Featured
              </label>
            </div>
          </section>

          {/* Pricing & availability */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Pricing & availability</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (₦) *">
                <input
                  required
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.price || ""}
                  onChange={(e) => set("price", parseFloat(e.target.value) || 0)}
                  className={inputCls}
                />
              </Field>
              <Field label="Original Price">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.originalPrice ?? ""}
                  onChange={(e) =>
                    set("originalPrice", e.target.value ? parseFloat(e.target.value) : undefined)
                  }
                  className={inputCls}
                />
              </Field>
            </div>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 text-sm font-sans text-secondary">
                <input
                  type="checkbox"
                  checked={!!form.soldOut}
                  onChange={(e) => set("soldOut", e.target.checked)}
                  className="w-4 h-4 accent-primary rounded"
                />
                Sold out (show banner; block purchase unless pre-order is on)
              </label>
              <label className="flex items-center gap-2 text-sm font-sans text-secondary">
                <input
                  type="checkbox"
                  checked={!!form.preorderAvailable}
                  onChange={(e) => set("preorderAvailable", e.target.checked)}
                  className="w-4 h-4 accent-primary rounded"
                />
                Available for pre-order
              </label>
            </div>
          </section>

          {/* Category */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Category</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Main Category *">
                <select
                  value={form.category.main}
                  onChange={(e) =>
                    set("category", { ...form.category, main: e.target.value as any })
                  }
                  className={inputCls}
                >
                  {MAIN_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Sub-category *">
                <input
                  required
                  value={form.category.sub}
                  onChange={(e) =>
                    set("category", { ...form.category, sub: e.target.value })
                  }
                  placeholder="e.g. Evening Wear"
                  className={inputCls}
                />
              </Field>
            </div>
          </section>

          {/* Tags */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Tags</h3>
            <Field label="Tags (comma separated)">
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                onBlur={handleTagsBlur}
                placeholder="e.g. luxury, evening, silk"
                className={inputCls}
              />
            </Field>
          </section>

          {/* Images */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Images</h3>
            <div className="flex flex-wrap gap-3">
              {(form.images ?? []).map((img, i) => (
                <div key={i} className="relative group w-20 h-20 rounded-md overflow-hidden border border-border">
                  <Image src={img.url} alt="" fill className="object-cover" sizes="80px" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} className="text-white" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-20 h-20 rounded-md border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    <Upload size={16} />
                    <span className="text-[10px]">Upload</span>
                  </>
                )}
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
          </section>

          {/* Variants */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Variants</h3>
              <button
                type="button"
                onClick={addVariant}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark transition-colors"
              >
                <Plus size={13} /> Add Variant
              </button>
            </div>

            {(form.variants ?? []).map((variant, vi) => (
              <div key={vi} className="border border-border rounded-md p-4 space-y-3 bg-muted/30">
                <div className="flex items-center gap-3">
                  <input
                    value={variant.name}
                    onChange={(e) => updateVariant(vi, "name", e.target.value)}
                    placeholder="Variant name (e.g. Size, Color)"
                    className={inputCls + " flex-1"}
                  />
                  <button
                    type="button"
                    onClick={() => removeVariant(vi)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="space-y-2">
                  {variant.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <input
                        value={opt.value}
                        onChange={(e) => updateOption(vi, oi, e.target.value)}
                        placeholder="Option value (e.g. XS, Red)"
                        className={inputCls + " flex-1"}
                      />
                      {variant.options.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOption(vi, oi)}
                          className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(vi)}
                    className="text-xs text-primary hover:text-primary-dark font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Plus size={12} /> Add Option
                  </button>
                </div>
              </div>
            ))}
          </section>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-white flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-md text-sm font-semibold font-sans text-secondary bg-muted hover:bg-border transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form"
            onClick={handleSubmit}
            disabled={saveMutation.status === "pending"}
            className="px-5 py-2.5 rounded-md text-sm font-semibold font-sans bg-primary text-secondary hover:bg-primary-dark transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            {saveMutation.status === "pending" && <Loader2 size={14} className="animate-spin" />}
            {product ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold font-sans text-secondary">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";
