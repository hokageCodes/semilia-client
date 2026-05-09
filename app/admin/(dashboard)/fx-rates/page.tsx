"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchFxRates, updateFxRates } from "../../../../lib/api/fxRates";

type FxForm = {
  USD: string;
  CAD: string;
  GBP: string;
};

export default function AdminFxRatesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [form, setForm] = useState<FxForm>({
    USD: "1360.05",
    CAD: "993.71",
    GBP: "1856.43",
  });

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    async function loadRates() {
      try {
        const data = await fetchFxRates();
        setForm({
          USD: String(data.rates.USD),
          CAD: String(data.rates.CAD),
          GBP: String(data.rates.GBP),
        });
        setUpdatedAt(data.updatedAt);
      } catch (_err) {
        setError("Failed to load FX rates.");
      } finally {
        setLoading(false);
      }
    }

    loadRates();
  }, [router]);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const payload = {
      USD: Number(form.USD),
      CAD: Number(form.CAD),
      GBP: Number(form.GBP),
    };

    if (!Number.isFinite(payload.USD) || payload.USD <= 0 ||
        !Number.isFinite(payload.CAD) || payload.CAD <= 0 ||
        !Number.isFinite(payload.GBP) || payload.GBP <= 0) {
      setError("All rates must be valid positive numbers.");
      return;
    }

    setSaving(true);
    try {
      const data = await updateFxRates(payload);
      setForm({
        USD: String(data.rates.USD),
        CAD: String(data.rates.CAD),
        GBP: String(data.rates.GBP),
      });
      setUpdatedAt(data.updatedAt);
    } catch (_err) {
      setError("Failed to update FX rates.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="py-6 px-2 md:px-6 lg:px-8 w-full max-w-3xl">
      <h1 className="font-heading text-3xl font-bold text-secondary mb-1">FX Rates</h1>
      <p className="text-sm text-muted-foreground font-sans mb-6">
        Set NGN-per-currency rates used by the storefront price display.
      </p>

      <form onSubmit={onSave} className="bg-white rounded-xl border border-border p-5 space-y-4">
        <RateField
          label="USD (NGN per $1)"
          value={form.USD}
          onChange={(value) => setForm((prev) => ({ ...prev, USD: value }))}
        />
        <RateField
          label="CAD (NGN per CA$1)"
          value={form.CAD}
          onChange={(value) => setForm((prev) => ({ ...prev, CAD: value }))}
        />
        <RateField
          label="GBP (NGN per £1)"
          value={form.GBP}
          onChange={(value) => setForm((prev) => ({ ...prev, GBP: value }))}
        />

        {updatedAt && (
          <p className="text-xs text-muted-foreground">
            Last updated: {new Date(updatedAt).toLocaleString()}
          </p>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving || loading}
          className="inline-flex items-center justify-center px-4 py-2.5 rounded-md bg-secondary text-white text-sm font-semibold disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save rates"}
        </button>
      </form>
    </div>
  );
}

function RateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-secondary/70 mb-1.5">{label}</span>
      <input
        type="number"
        min="0.0001"
        step="0.01"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 px-3 rounded-md border border-border bg-background text-sm"
      />
    </label>
  );
}
