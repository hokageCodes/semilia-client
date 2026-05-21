"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { LucideLoader2 } from "lucide-react";
import { loginAdmin, type AdminLoginResult } from "../../lib/api/auth";
import {
  saveAdminToken,
  setAdminCookieSession,
  verifyAdminSession,
} from "../../lib/api/adminAuth";
import { Button } from "../../components/ui/button";
import { Input } from "../ui/input";

const schema = z.object({
  email: z.string().email({ message: "Enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

type FormValues = z.infer<typeof schema>;

export default function AdminLoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation<AdminLoginResult, Error, FormValues>({
    mutationFn: loginAdmin,
    onSuccess: async (data) => {
      try {
        if (data.token) {
          await verifyAdminSession(data.token);
          saveAdminToken(data.token);
        } else {
          // API omitted JWT in JSON (e.g. AUTH_OMIT_JWT_BODY on an old deploy) — try httpOnly cookie from login response
          await verifyAdminSession();
          setAdminCookieSession();
        }
        toast.success("Login successful");
        router.replace("/admin/dashboard");
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Could not verify admin session with the API";
        if (!data.token) {
          toast.error(
            `${message} The API did not return a session token — remove AUTH_OMIT_JWT_BODY on the API Vercel project and redeploy the server.`,
          );
        } else {
          toast.error(message);
        }
      }
    },
    onError: (err) => {
      toast.error(err.message || "Login failed");
    },
  });

  return (
    <form
      className="w-full max-w-md space-y-8 rounded-xl border border-border bg-card p-8 md:p-10 shadow-luxury"
      onSubmit={handleSubmit((values) => {
        mutation.mutate(values);
      })}
      autoComplete="off"
    >
      <div className="space-y-3">
        <label
          htmlFor="email"
          className="block font-sans text-sm font-semibold uppercase tracking-wider text-secondary"
        >
          Email
        </label>
        <Input
          id="email"
          type="email"
          {...register("email")}
          autoFocus
          aria-invalid={!!errors.email}
          placeholder="you@example.com"
          className="h-12 md:h-14 rounded-lg border-border bg-background px-4 text-base md:text-lg placeholder:text-secondary-light/70"
        />
        {errors.email && (
          <p className="font-sans text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>
      <div className="space-y-3">
        <label
          htmlFor="password"
          className="block font-sans text-sm font-semibold uppercase tracking-wider text-secondary"
        >
          Password
        </label>
        <Input
          id="password"
          type="password"
          {...register("password")}
          aria-invalid={!!errors.password}
          placeholder="••••••••"
          className="h-12 md:h-14 rounded-lg border-border bg-background px-4 text-base md:text-lg placeholder:text-secondary-light/70"
        />
        {errors.password && (
          <p className="font-sans text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>
      <Button
        type="submit"
        className="w-full h-12 md:h-14 rounded-lg text-base md:text-lg font-semibold tracking-wide shadow-gold"
        disabled={isSubmitting || mutation.status === "pending"}
        aria-busy={isSubmitting || mutation.status === "pending"}
        size="lg"
      >
        {isSubmitting || mutation.status === "pending" ? (
          <>
            <LucideLoader2 className="animate-spin h-6 w-6" aria-hidden />
            <span>Signing in…</span>
          </>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}
