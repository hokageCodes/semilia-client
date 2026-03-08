"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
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
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
  message?: string;
}

export default function AdminLoginForm() {
  const router = useRouter();  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const mutation = useMutation<LoginResponse, Error, FormValues>({
    mutationFn: loginAdmin,
    onSuccess: (data) => {
      localStorage.setItem("admin_token", data.token);
      toast.success("Login successful");
      router.push("/admin/dashboard");
    },
    onError: (err) => {
      toast.error(err.message || "Login failed");
    },
  });

  return (
    <form
      className="space-y-6 max-w-sm mx-auto bg-white p-8 rounded-xl shadow-lg border"
      onSubmit={handleSubmit((values) => {
        console.log("FORM SUBMIT", values);
        mutation.mutate(values);
      })}
      autoComplete="off"
    >
      <div>
        <label htmlFor="email" className="block mb-1 font-medium">Email</label>
        <Input
          id="email"
          type="email"
          {...register("email")}
          autoFocus
          aria-invalid={!!errors.email}
          placeholder="Enter your email"
        />
        {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className="block mb-1 font-medium">Password</label>
        <Input
          id="password"
          type="password"
          {...register("password")}
          aria-invalid={!!errors.password}
          placeholder="Enter your password"
        />
        {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
      </div>
      <Button
        type="submit"
        className="w-full h-11 text-base font-semibold flex items-center justify-center gap-2"
        disabled={isSubmitting || mutation.status === 'pending'}
        aria-busy={isSubmitting || mutation.status === 'pending'}
        size="lg"
      >
        {(isSubmitting || mutation.status === 'pending') ? (
          <>
            <LucideLoader2 className="animate-spin w-5 h-5" />
            <span>Loading...</span>
          </>
        ) : (
          "Sign in as Admin"
        )}
      </Button>
    </form>
  );
}
