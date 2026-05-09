"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { LucideLoader2 } from "lucide-react";
import { loginAdmin } from "../../lib/api/auth"
import { Button } from "../../components/ui/button";
import { Input } from "../ui/input";
const schema = z.object({
  email: z.string().email({ message: "Enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

type FormValues = z.infer<typeof schema>;

interface LoginResponse {
  token?: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  message?: string;
}

export default function AdminLoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation<LoginResponse, Error, FormValues>({
    mutationFn: loginAdmin,
    onSuccess: (data) => {
      if (process.env.NODE_ENV !== "production" && data.token) {
        localStorage.setItem("admin_token", data.token);
      }
      toast.success("Login successful");
      window.location.assign("/admin/dashboard");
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
