"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Upload, X } from "lucide-react";
import Image from "next/image";
import { toast } from "react-toastify";
import Link from "next/link";
import {
  createEntry,
  updateEntry,
  uploadLogbookImage,
  type LogbookEntry,
  type LogbookPayload,
} from "../../lib/api/logbook";

interface FormState {
  image: string;
  caption: string;
  order: string;
  isActive: boolean;
}

const defaultState: FormState = { image: "", caption: "", order: "0", isActive: true };

function entryToForm(e: LogbookEntry): FormState {
  return {
    image: e.image,
    caption: e.caption,
    order: String(e.order),
    isActive: e.isActive,
  };
}

export default function LogbookFormPage({ entry }: { entry?: LogbookEntry }) {
  const isEdit = !!entry;
  const router = useRouter();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(isEdit ? entryToForm(entry!) : defaultState);
  const [uploading, setUploading] = useState(false);

  function set<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const img = await uploadLogbookImage(file);
      set("image", img.url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const saveMutation = useMutation({
    mutationFn: (payload: LogbookPayload) =>
      isEdit ? updateEntry(entry!._id, payload) : createEntry(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-logbook"] });
      toast.success(isEdit ? "Entry updated" : "Entry created");
      router.push("/admin/logbook");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Save failed");
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.image) { toast.error("Image is required"); return; }
    if (!form.caption.trim()) { toast.error("Caption is required"); return; }
    saveMutation.mutate({
      image: form.image,
      caption: form.caption.trim(),
      order: parseInt(form.order) || 0,
      isActive: form.isActive,
    });
  }

  const isPending = saveMutation.status === "pending";

  return (
    <div className="w-full min-w-0 max-w-xl">
      <div className="mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
        <Link
          href="/admin/logbook"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-secondary"
          aria-label="Back to logbook"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold text-secondary sm:text-3xl">
            {isEdit ? "Edit entry" : "New entry"}
          </h1>
          <p className="mt-0.5 truncate text-sm font-sans text-muted-foreground">
            {isEdit ? `Editing "${entry!.caption}"` : "Add a new logbook entry"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-5 rounded-xl border border-border bg-white p-4 shadow-card sm:p-6">

          {/* Image upload */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Image <span className="text-destructive">*</span>
            </label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            {form.image ? (
              <div className="relative rounded-lg overflow-hidden border border-border h-56 bg-muted group">
                <Image src={form.image} alt="Preview" fill className="object-cover" sizes="(max-width: 768px) 100vw, 224px" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-md text-xs font-semibold font-sans text-secondary hover:bg-muted transition-colors"
                  >
                    {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => set("image", "")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-md text-xs font-semibold font-sans text-destructive hover:bg-red-50 transition-colors"
                  >
                    <X size={12} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="w-full h-36 rounded-lg border-2 border-dashed border-border hover:border-primary/50 bg-muted/30 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary disabled:opacity-60"
              >
                {uploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                <span className="text-xs font-sans font-medium">
                  {uploading ? "Uploading…" : "Click to upload image"}
                </span>
              </button>
            )}
          </div>

          {/* Caption */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Caption <span className="text-destructive">*</span>
            </label>
            <input
              value={form.caption}
              onChange={(e) => set("caption", e.target.value)}
              placeholder="e.g. Lagos, Jan 2025"
              className="w-full h-10 px-4 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
            />
          </div>

          {/* Order */}
          <div>
            <label className="block text-xs font-semibold font-sans text-secondary uppercase tracking-widest mb-1.5">
              Display Order
            </label>
            <input
              type="number"
              min="0"
              value={form.order}
              onChange={(e) => set("order", e.target.value)}
              className="w-32 h-10 px-4 rounded-md bg-white border border-border text-sm font-sans text-secondary focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
            />
            <p className="text-xs text-muted-foreground font-sans mt-1">
              Lower number = shown first. The first 5 active entries appear on the homepage.
            </p>
          </div>

          {/* Active toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold font-sans text-secondary uppercase tracking-widest">Active</p>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">Show this entry on the storefront</p>
            </div>
            <button
              type="button"
              onClick={() => set("isActive", !form.isActive)}
              className={`w-10 h-6 rounded-full transition-colors relative ${form.isActive ? "bg-primary" : "bg-border"}`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isActive ? "translate-x-5" : "translate-x-1"}`}
              />
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
          <Link
            href="/admin/logbook"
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
            {isEdit ? "Save Changes" : "Create Entry"}
          </button>
        </div>
      </form>
    </div>
  );
}
