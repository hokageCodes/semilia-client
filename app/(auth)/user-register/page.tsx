"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useState } from "react";
import { useStoreAuth } from "../../../lib/StoreAuthContext";
import { registerRequest } from "../../../lib/api/storeAuth";

const registerSchema = Yup.object({
  name: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name is too long")
    .required("Full name is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords do not match")
    .required("Please confirm your password"),
});

type Field = "name" | "email" | "password" | "confirmPassword";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useStoreAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "", confirmPassword: "" },
    validationSchema: registerSchema,
    validateOnBlur: true,
    validateOnChange: false,
    onSubmit: async (values, { setFieldError, setSubmitting }) => {
      try {
        await registerRequest(values.name, values.email, values.password);
        await login(values.email, values.password);
        toast.success("Account created! Welcome to Semilia.");
        router.push("/account");
      } catch (err: any) {
        const message: string = err?.message ?? "Something went wrong. Please try again.";
        if (
          message.toLowerCase().includes("email") &&
          message.toLowerCase().includes("already exists")
        ) {
          setFieldError("email", message);
        } else {
          toast.error(message);
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fieldClass = (name: Field) =>
    `w-full h-11 px-4 bg-transparent border text-secondary text-sm font-sans placeholder:text-secondary/25 focus:outline-none focus:ring-1 transition rounded-sm ${
      formik.touched[name] && formik.errors[name]
        ? "border-red-400 focus:border-red-400 focus:ring-red-100"
        : "border-secondary/20 focus:border-secondary/50 focus:ring-secondary/10"
    }`;

  return (
    <div className="min-h-screen flex">
      {/* Left: Brand panel */}
      <div className="hidden lg:flex w-1/2 bg-secondary relative flex-col overflow-hidden">
        {/* Background fashion image */}
        <Image
          src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop&q=80"
          alt=""
          fill
          className="object-cover object-top"
          priority
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/90 via-secondary/75 to-secondary/55" />

        <Image
          src="/semilia-logo-nobg.png"
          alt="Semilia"
          width={160}
          height={56}
          className="absolute top-10 left-10 object-contain z-10"
          priority
        />
        <div className="absolute bottom-12 left-10 right-10 z-10">
          <p className="font-serif text-5xl text-white leading-tight mb-4">
            Your style,<br />your story.
          </p>
          <p className="font-sans text-sm text-white/40 leading-relaxed max-w-xs">
            Join Semilia and unlock a curated world of fashion crafted for you.
          </p>
        </div>
      </div>

      {/* Right: Form */}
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

          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-2">
            New Here?
          </p>
          <h1 className="font-serif text-3xl text-secondary mb-1">Create Account</h1>
          <p className="font-sans text-sm text-secondary/40 mb-8">
            Join the Semilia community
          </p>

          <form onSubmit={formik.handleSubmit} noValidate className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-secondary/50 mb-1.5">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                autoFocus
                autoComplete="name"
                placeholder="Your name"
                {...formik.getFieldProps("name")}
                className={fieldClass("name")}
              />
              {formik.touched.name && formik.errors.name && (
                <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px] text-red-500">
                  <AlertCircle size={11} className="flex-shrink-0" />
                  {formik.errors.name}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-secondary/50 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...formik.getFieldProps("email")}
                className={fieldClass("email")}
              />
              {formik.touched.email && formik.errors.email && (
                <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px] text-red-500">
                  <AlertCircle size={11} className="flex-shrink-0" />
                  {formik.errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-secondary/50 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  {...formik.getFieldProps("password")}
                  className={`${fieldClass("password")} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary/30 hover:text-secondary/60 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px] text-red-500">
                  <AlertCircle size={11} className="flex-shrink-0" />
                  {formik.errors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block font-sans text-[10px] uppercase tracking-widest text-secondary/50 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  {...formik.getFieldProps("confirmPassword")}
                  className={`${fieldClass("confirmPassword")} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary/30 hover:text-secondary/60 transition-colors"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="mt-1.5 flex items-center gap-1.5 font-sans text-[11px] text-red-500">
                  <AlertCircle size={11} className="flex-shrink-0" />
                  {formik.errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full h-12 bg-secondary text-white font-sans text-[11px] font-bold uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {formik.isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {formik.isSubmitting ? "Creating Account…" : "Create Account"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-secondary/10" />
            <span className="font-sans text-[10px] text-secondary/30 uppercase tracking-widest">or</span>
            <div className="flex-1 h-px bg-secondary/10" />
          </div>

          <p className="text-center font-sans text-sm text-secondary/50">
            Already have an account?{" "}
            <Link
              href="/user-login"
              className="text-secondary font-semibold border-b border-secondary/30 hover:border-secondary transition-colors pb-px"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
