"use client";

import { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Loader2, MailCheck } from "lucide-react";
import { verifyEmailRequest, resendVerificationRequest } from "../../../lib/api/storeAuth";
import { useStoreAuth } from "../../../lib/StoreAuthContext";
import { toast } from "react-toastify";


function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams?.get("email") ?? "";
  const { setSession } = useStoreAuth();

  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  function handleChange(i: number, val: string) {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setCode(pasted.split(""));
      inputs.current[5]?.focus();
      e.preventDefault();
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length < 6) return;
    setSubmitting(true);
    try {
      const data = await verifyEmailRequest(email, fullCode);
      setSession(
        {
          id: data.user._id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role,
        },
        data.token,
      );
      toast.success("Email verified! Welcome to Semilia.");
      router.replace("/account");
    } catch (err: any) {
      toast.error(err?.message ?? "Invalid or expired code.");
      setCode(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!email) return;
    setResending(true);
    try {
      await resendVerificationRequest(email);
      toast.success("New code sent — check your inbox.");
      setCode(["", "", "", "", "", ""]);
      inputs.current[0]?.focus();
    } catch (err: any) {
      toast.error(err?.message ?? "Could not resend code. Try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex w-1/2 bg-secondary relative flex-col overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/95 via-secondary/85 to-secondary/70" />
        <Image
          src="/semilia-logo-nobg.png"
          alt="Semilia"
          width={160}
          height={56}
          className="absolute top-10 left-10 object-contain z-10"
          priority
        />
        <div className="absolute bottom-12 left-10 right-10 z-10">
          <p className="font-serif text-5xl text-white leading-tight mb-4">One step<br />away.</p>
          <p className="font-sans text-sm text-white/40 leading-relaxed max-w-xs">
            Check your inbox for the 6-digit code we sent. It expires in 15 minutes.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 flex-col justify-center items-center px-8 py-16 bg-white">
        <div className="w-full max-w-sm">

          <div className="lg:hidden mb-10 text-center">
            <Image
              src="/semilia-logo-nobg.png"
              alt="Semilia"
              width={140}
              height={50}
              className="object-contain mx-auto brightness-0"
              priority
            />
          </div>

          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <MailCheck size={22} className="text-primary" />
          </div>

          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
            Verify Your Email
          </p>
          <h1 className="font-serif text-3xl text-secondary mb-2">Enter your code</h1>
          {email && (
            <p className="font-sans text-sm text-secondary/40 mb-8">
              Sent to <span className="text-secondary font-medium">{email}</span>
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 6-digit OTP input */}
            <div className="flex gap-2 justify-between" onPaste={handlePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  className="w-12 h-14 text-center text-xl font-bold font-mono text-secondary border border-secondary/20 rounded-sm focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary/20 transition-colors bg-white"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting || code.join("").length < 6}
              className="w-full h-12 bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {submitting ? "Verifying…" : "Verify Email"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-secondary/10" />
            <span className="font-sans text-[10px] text-secondary/30 uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-secondary/10" />
          </div>

          <p className="text-center font-sans text-sm text-secondary/50">
            Didn't receive it?{" "}
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-secondary font-semibold border-b border-secondary/30 hover:border-secondary transition-colors pb-px disabled:opacity-50"
            >
              {resending ? "Sending…" : "Resend code"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailForm />
    </Suspense>
  );
}
