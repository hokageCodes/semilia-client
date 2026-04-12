"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Loader2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { checkNewsletterStatus, subscribeNewsletter, unsubscribeNewsletter } from "../../../../lib/api/newsletter";
import { toastSuccess, toastError } from "../../../../lib/toast";

export default function NewsletterPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading: authLoading } = useStoreAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isLoggedIn) router.replace("/user-login?redirect=/account/newsletter");
  }, [authLoading, isLoggedIn, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["newsletter-status", user?.email],
    queryFn: () => checkNewsletterStatus(user!.email),
    enabled: isLoggedIn && !!user?.email,
  });

  const { mutate: toggle, isPending } = useMutation({
    mutationFn: async () => {
      if (data?.subscribed) {
        await unsubscribeNewsletter(user!.email);
      } else {
        await subscribeNewsletter(user!.email);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["newsletter-status", user?.email] });
      toastSuccess(data?.subscribed ? "Unsubscribed from newsletter." : "You're on the list!");
    },
    onError: (err) => toastError(err, "Could not update subscription. Please try again."),
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const subscribed = data?.subscribed ?? false;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-muted-foreground hover:text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-0.5">My Account</p>
          <h1 className="font-serif text-2xl lg:text-3xl text-secondary">Newsletter</h1>
        </div>
      </div>

      <div className="bg-white border border-border rounded-xl p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-10 h-10 rounded-lg bg-secondary/5 flex items-center justify-center flex-shrink-0">
            <Mail size={18} className="text-secondary" />
          </div>
          <div>
            <p className="font-sans text-sm font-semibold text-secondary mb-1">Semilia Newsletter</p>
            <p className="font-sans text-xs text-muted-foreground leading-relaxed">
              New arrivals, exclusive offers, and style inspiration — straight to your inbox.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground font-sans text-sm">
            <Loader2 size={15} className="animate-spin" />
            Checking status…
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
            <div>
              <p className="font-sans text-xs text-secondary/50 uppercase tracking-widest mb-0.5">Status</p>
              <p className={`font-sans text-sm font-semibold ${subscribed ? "text-emerald-600" : "text-secondary/40"}`}>
                {subscribed ? "Subscribed" : "Not subscribed"}
              </p>
              <p className="font-sans text-[11px] text-muted-foreground mt-0.5">{user.email}</p>
            </div>
            <button
              onClick={() => toggle()}
              disabled={isPending}
              className={`flex items-center gap-2 px-5 py-2.5 font-sans text-[10px] uppercase tracking-widest transition-colors rounded-sm disabled:opacity-50 flex-shrink-0 ${
                subscribed
                  ? "border border-secondary/20 text-secondary/60 hover:border-secondary/50 hover:text-secondary"
                  : "bg-secondary text-white hover:bg-secondary/90"
              }`}
            >
              {isPending && <Loader2 size={12} className="animate-spin" />}
              {subscribed ? "Unsubscribe" : "Subscribe"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
