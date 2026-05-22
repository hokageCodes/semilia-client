"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Upload, X } from "lucide-react";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  createCollection,
  updateCollection,
  type Collection,
  type CollectionPayload,
} from "../../lib/api/collections";
import { uploadProductImage } from "../../lib/api/products";


interface FormState {
  name: string;
  description: string;
  bannerImage: string;
  season: string;
}

function getCurrentSeason(): string {
  const now = new Date();
  const month = now.getMonth(); // 0 = Jan
  const year = now.getFullYear();
  // Jan–Jun → SS, Jul–Dec → AW
  return month < 6 ? `Spring / Summer ${year}` : `Autumn / Winter ${year}`;
}

const defaultState: FormState = {
  name: "",
  description: "",
  bannerImage: "",
  season: getCurrentSeason(),
};

function collectionToForm(c: Collection): FormState {
  return {
    name: c.name,
    description: c.description ?? "",
    bannerImage: c.bannerImage ?? "",
    season: c.season ?? "",
  };
}

interface Props {
  collection?: Collection;
}

export default function CollectionFormPage({ collection }: Props) {
  const isEdit = !!collection;
  const router = useRouter();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>(
    isEdit ? collectionToForm(collection!) : defaultState
  );
  const [uploading, setUploading] = useState(false);

  function set(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const img = await uploadProductImage(file);
      set("bannerImage", img.url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  const saveMutation = useMutation({
    mutationFn: (payload: CollectionPayload) =>
      isEdit
        ? updateCollection(collection!._id, payload)
        : createCollection(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-collections"] });
      toast.success(isEdit ? "Collection updated" : "Collection created");
      router.push("/admin/collections");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Save failed");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Collection name is required");
      return;
    }
    const payload: CollectionPayload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      bannerImage: form.bannerImage.trim() || undefined,
      season: form.season.trim() || undefined,
    };
    saveMutation.mutate(payload);
  }

  const isPending = saveMutation.status === "pending";

  return (
    <div className="w-full min-w-0 max-w-2xl">
      <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
        <Link
          href="/admin/collections"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-secondary"
          aria-label="Back to collections"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">
            {isEdit ? "Edit collection" : "New collection"}
          </h1>
          <p className="mt-0.5 truncate text-sm font-sans text-muted-foreground">
            {isEdit ? `Editing "${collection!.name}"` : "Add a new collection to your store"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-5 rounded-xl border border-border bg-white p-4 shadow-card sm:p-6">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Name <span className="text-destructive">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Summer 2025"
              className="w-full h-10 px-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
            />
          </div>

          {/* Season */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Season
              <span className="ml-2 text-[10px] font-normal normal-case tracking-normal text-muted-foreground">(auto-detected — override if needed)</span>
            </label>
            <input
              value={form.season}
              onChange={(e) => set("season", e.target.value)}
              placeholder="e.g. SS 2026"
              className="w-full h-10 px-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="A short description of this collection…"
              rows={4}
              className="w-full px-4 py-3 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition resize-none"
            />
          </div>

          {/* Banner Image */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Banner Image
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {form.bannerImage ? (
              <div className="relative rounded-lg overflow-hidden border border-border h-44 bg-muted group">
                <img
                  src={form.bannerImage}
                  alt="Banner preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-md text-xs font-semibold font-sans text-secondary hover:bg-muted transition-colors"
                  >
                    {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => set("bannerImage", "")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-md text-xs font-semibold font-sans text-destructive hover:bg-red-50 transition-colors"
                  >
                    <X size={12} />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full h-32 rounded-lg border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Upload size={20} />
                )}
                <span className="text-xs font-sans font-medium">
                  {uploading ? "Uploading…" : "Click to upload banner image"}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
          <Link
            href="/admin/collections"
            className="rounded-md border border-border px-5 py-2.5 text-center text-sm font-semibold font-sans text-secondary transition-colors hover:bg-muted"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-semibold font-sans text-secondary shadow-gold transition-colors hover:bg-primary-dark disabled:opacity-60 sm:flex-1 sm:max-w-xs"
          >
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {isEdit ? "Save Changes" : "Create Collection"}
          </button>
        </div>
      </form>
    </div>
  );
}
