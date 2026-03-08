"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { subscribeNewsletter } from "../../../lib/api/newsletter";

export default function CTASection() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setError("");
    setLoading(true);
    try {
      await subscribeNewsletter(email);
      setSubmitted(true);
      setEmail("");
    } catch (err: any) {
      const msg: string =
        err?.response?.data?.message ||
        err?.message ||
        "Something went wrong. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative py-24 px-4 lg:px-10 bg-background overflow-hidden">

      {/* Gold top line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="relative max-w-2xl mx-auto flex flex-col items-center text-center">

        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-4">
          Join The Inner Circle
        </p>

        <h2 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-5">
          First to the Drop.<br />
          <span className="italic text-primary">Always.</span>
        </h2>

        <p className="font-sans text-sm text-secondary/50 leading-relaxed mb-10 max-w-sm">
          Subscribe for early access to new collections, exclusive member offers, and behind-the-scenes content from the Semilia studio.
        </p>

        {submitted ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-px bg-primary mx-auto" />
            <p className="font-serif text-lg text-secondary italic">You're on the list.</p>
            <p className="font-sans text-xs text-secondary/40 uppercase tracking-widest">
              Watch your inbox.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="w-full flex flex-col sm:flex-row gap-3 max-w-md"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              placeholder="Your email address"
              required
              disabled={loading}
              className="flex-1 h-12 px-4 bg-transparent border border-secondary/20 text-secondary text-sm font-sans placeholder:text-secondary/30 focus:outline-none focus:border-primary/60 transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading}
              className="h-12 px-6 bg-secondary text-white text-[10px] font-sans font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors flex-shrink-0 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 size={12} className="animate-spin" />}
              {loading ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
        )}

        {error && (
          <p className="mt-3 font-sans text-xs text-red-500">{error}</p>
        )}

        {/* Divider */}
        <div className="flex items-center gap-4 mt-12 w-full max-w-xs">
          <div className="flex-1 h-px bg-secondary/10" />
          <span className="font-sans text-[9px] uppercase tracking-widest text-secondary/30">or</span>
          <div className="flex-1 h-px bg-secondary/10" />
        </div>

        <Link
          href="/products"
          className="mt-6 flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-widest text-secondary/50 hover:text-primary border-b border-secondary/20 hover:border-primary/40 pb-0.5 transition-colors"
        >
          Browse The Collection <ArrowRight size={11} />
        </Link>

      </div>

      {/* Gold bottom line */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </section>
  );
}
