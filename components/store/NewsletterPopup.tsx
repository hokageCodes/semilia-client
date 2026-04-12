"use client";
import { useEffect, useState } from "react";
import { X, ArrowRight, Loader2 } from "lucide-react";
import { subscribeNewsletter } from "../../lib/api/newsletter";

const STORAGE_KEY = "semilia_newsletter_dismissed";
const DELAY_MS = 35000; // 35 seconds

export default function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Don't show if already dismissed or subscribed
    if (localStorage.getItem(STORAGE_KEY)) return;

    const timer = setTimeout(() => setVisible(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");
    try {
      await subscribeNewsletter(email.trim());
      setDone(true);
      localStorage.setItem(STORAGE_KEY, "1");
      setTimeout(() => setVisible(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center px-4">
      {/* Blurred backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={dismiss}
      />

      {/* Modal — above backdrop */}
      <div className="relative z-10 w-full max-w-md">
        <div className="relative w-full max-w-lg bg-secondary rounded-2xl overflow-hidden shadow-2xl">

          {/* Close */}
          <button
            onClick={dismiss}
            className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors z-10"
            aria-label="Close"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col lg:flex-row">
            {/* Image side */}
            <div className="hidden lg:block w-48 flex-shrink-0 bg-gradient-to-b from-primary/20 to-secondary relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('/semilia-logo-nobg.png')] bg-center bg-no-repeat bg-contain opacity-10" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-px h-3/4 bg-primary/30" />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 px-8 py-10">
              {!done ? (
                <>
                  <p className="font-sans text-[10px] font-bold uppercase tracking-[0.35em] text-primary mb-3">
                    Exclusive Access
                  </p>
                  <h2 className="font-serif text-2xl lg:text-3xl text-white leading-tight mb-3">
                    Join the Semilia<br />Inner Circle
                  </h2>
                  <p className="font-sans text-sm text-white/45 leading-relaxed mb-7">
                    Be first to new arrivals, private sales, and behind-the-scenes moments — straight to your inbox.
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      className="w-full h-11 px-4 rounded-md bg-white/8 border border-white/15 text-sm font-sans text-white placeholder:text-white/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40 transition"
                    />
                    {error && (
                      <p className="text-xs text-red-400 font-sans">{error}</p>
                    )}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 h-11 bg-primary text-secondary font-sans text-[11px] font-bold uppercase tracking-widest rounded-md hover:bg-primary/90 transition-colors disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <>Join the List <ArrowRight size={13} /></>
                      )}
                    </button>
                  </form>

                  <p className="font-sans text-[10px] text-white/20 mt-4 text-center">
                    No spam. Unsubscribe anytime.
                  </p>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mb-4">
                    <span className="text-primary text-xl">✓</span>
                  </div>
                  <h2 className="font-serif text-2xl text-white mb-2">You're in.</h2>
                  <p className="font-sans text-sm text-white/45">
                    Check your inbox for a welcome from Semilia.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
