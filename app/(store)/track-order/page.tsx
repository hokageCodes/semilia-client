import Link from "next/link";

export const metadata = { title: "Track Order — Semilia" };

export default function TrackOrderPage() {
  return (
    <div className="min-h-[70vh] max-w-2xl mx-auto px-6 lg:px-10 py-20">
      <div className="mb-10">
        <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
          Order Status
        </p>
        <h1 className="font-serif text-4xl lg:text-5xl text-secondary leading-tight mb-6">
          Track Your Order
        </h1>
        <div className="h-px w-16 bg-primary/40 mb-8" />
      </div>

      <p className="font-sans text-sm text-secondary/70 leading-relaxed mb-8">
        Sign in to your account to view your order history and real-time delivery status for all your purchases.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/user-login"
          className="px-7 py-3.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors text-center"
        >
          Sign In to My Account
        </Link>
        <Link
          href="/contact"
          className="px-7 py-3.5 border border-secondary/20 text-secondary font-sans text-[10px] uppercase tracking-widest hover:border-secondary/50 transition-colors text-center"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
