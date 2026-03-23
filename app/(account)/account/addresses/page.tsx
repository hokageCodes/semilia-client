"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Loader2, MapPin, CheckCircle, AlertCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { fetchProfile, updateProfile, type Address } from "../../../../lib/api/users";

const BLANK: Omit<Address, "_id"> = {
  street: "", city: "", state: "", country: "Nigeria", zipCode: "", type: "shipping",
};

export default function AddressesPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useStoreAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isLoggedIn) router.replace("/user-login?redirect=/account/addresses");
  }, [authLoading, isLoggedIn, router]);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<Address, "_id">>(BLANK);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    enabled: isLoggedIn,
  });

  const { mutate: save, isPending: saving } = useMutation({
    mutationFn: (addresses: Address[]) => updateProfile({ addresses }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setShowForm(false);
      setForm(BLANK);
      setFeedback({ type: "success", message: "Addresses updated." });
    },
    onError: () => setFeedback({ type: "error", message: "Failed to save. Please try again." }),
  });

  if (authLoading || !isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const addresses: Address[] = profile?.addresses ?? [];

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    save([...addresses, form]);
  }

  function handleDelete(index: number) {
    setFeedback(null);
    save(addresses.filter((_, i) => i !== index));
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-muted-foreground hover:text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-0.5">My Account</p>
          <h1 className="font-serif text-2xl lg:text-3xl text-secondary">Saved Addresses</h1>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg mb-6 text-sm font-sans ${
          feedback.type === "success"
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-red-50 text-red-600 border border-red-200"
        }`}>
          {feedback.type === "success" ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
          {feedback.message}
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-16">
          <Loader2 size={24} className="animate-spin text-primary" />
        </div>
      )}

      {/* Address list */}
      {!isLoading && (
        <div className="space-y-3 mb-6">
          {addresses.length === 0 && !showForm && (
            <div className="bg-white border border-border rounded-xl p-8 text-center">
              <MapPin size={28} className="text-secondary/20 mx-auto mb-3" />
              <p className="font-sans text-sm text-secondary/40">No saved addresses yet.</p>
            </div>
          )}
          {addresses.map((addr, i) => (
            <div key={i} className="bg-white border border-border rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <MapPin size={15} className="text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-sans text-sm font-medium text-secondary leading-snug">{addr.street}</p>
                  <p className="font-sans text-xs text-muted-foreground mt-0.5">
                    {addr.city}, {addr.state}, {addr.country} {addr.zipCode}
                  </p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-secondary/5 font-sans text-[10px] uppercase tracking-wider text-secondary/50 capitalize">
                    {addr.type ?? "shipping"}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(i)}
                disabled={saving}
                className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0 disabled:opacity-40"
                aria-label="Remove address"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add form */}
      {showForm ? (
        <form onSubmit={handleAdd} className="bg-white border border-border rounded-xl p-6 space-y-4">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-secondary/40">New Address</h2>

          <div>
            <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Street Address</label>
            <input required value={form.street} onChange={e => setForm(f => ({ ...f, street: e.target.value }))}
              className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">City</label>
              <input required value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors" />
            </div>
            <div>
              <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">State</label>
              <input required value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Country</label>
              <input required value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors" />
            </div>
            <div>
              <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">ZIP / Postal Code</label>
              <input required value={form.zipCode} onChange={e => setForm(f => ({ ...f, zipCode: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as "shipping" | "billing" }))}
              className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary focus:outline-none focus:border-secondary/50 transition-colors bg-white">
              <option value="shipping">Shipping</option>
              <option value="billing">Billing</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 rounded-sm">
              {saving && <Loader2 size={13} className="animate-spin" />}
              Save Address
            </button>
            <button type="button" onClick={() => { setShowForm(false); setForm(BLANK); }}
              className="font-sans text-xs text-muted-foreground hover:text-secondary transition-colors">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        addresses.length < 5 && (
          <button onClick={() => { setShowForm(true); setFeedback(null); }}
            className="flex items-center gap-2 px-5 py-3 border border-dashed border-secondary/20 rounded-xl text-secondary/50 hover:border-secondary/40 hover:text-secondary transition-colors font-sans text-xs w-full justify-center">
            <Plus size={14} />
            Add New Address {addresses.length > 0 && `(${addresses.length}/5)`}
          </button>
        )
      )}
    </div>
  );
}
