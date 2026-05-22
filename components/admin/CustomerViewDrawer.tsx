"use client";
import { useState, useEffect } from "react";
import { X, Loader2, MapPin, ShieldCheck, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { updateCustomer, type Customer } from "../../lib/api/customers";

const inputCls =
  "w-full h-9 px-3 rounded-md bg-white border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition";

interface Props {
  customer: Customer | null;
  onClose: () => void;
  onUpdated: () => void;
}

export default function CustomerViewDrawer({ customer, onClose, onUpdated }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"user" | "admin">("user");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [tab, setTab] = useState<"details" | "addresses">("details");

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setEmail(customer.email);
      setRole(customer.role);
      setPassword("");
    }
  }, [customer]);

  const mutation = useMutation({
    mutationFn: () => {
      const payload: any = { name, email, role };
      if (password) payload.password = password;
      return updateCustomer(customer!._id, payload);
    },
    onSuccess: () => {
      toast.success("Customer updated");
      onUpdated();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Update failed");
    },
  });

  if (!customer) return null;

  const initials = customer.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const hasChanges =
    name !== customer.name ||
    email !== customer.email ||
    role !== customer.role ||
    password.length > 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-end sm:items-stretch">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <div className="relative z-10 flex h-[92dvh] w-full max-h-screen flex-col overflow-hidden bg-white shadow-luxury sm:h-screen sm:max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold font-sans text-primary">{initials}</span>
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-secondary leading-tight">{customer.name}</h2>
              <p className="text-xs text-muted-foreground font-sans mt-0.5">{customer.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-secondary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border flex-shrink-0">
          {(["details", "addresses"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-xs font-semibold font-sans uppercase tracking-widest transition-colors ${
                tab === t
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-secondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === "details" && (
            <div className="space-y-5">
              {/* Role badge */}
              <div className="flex items-center gap-2">
                {customer.role === "admin" ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-primary/10 text-primary border-primary/20">
                    <ShieldCheck size={10} /> Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold font-sans border bg-muted text-muted-foreground border-border">
                    <User size={10} /> Customer
                  </span>
                )}
                {customer.createdAt && (
                  <span className="text-[11px] text-muted-foreground font-sans">
                    Joined{" "}
                    {new Date(customer.createdAt).toLocaleDateString("en-NG", {
                      day: "numeric", month: "short", year: "numeric",
                    })}
                  </span>
                )}
              </div>

              <div className="border-t border-border pt-5 space-y-4">
                <h3 className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest">
                  Edit Details
                </h3>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold font-sans text-secondary">Full Name</label>
                  <div className="relative">
                    <User size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls + " pl-8"}
                      placeholder="Full name"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold font-sans text-secondary">Email</label>
                  <div className="relative">
                    <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls + " pl-8"}
                      placeholder="Email address"
                    />
                  </div>
                </div>

                {/* Role */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold font-sans text-secondary">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as "user" | "admin")}
                    className={inputCls}
                  >
                    <option value="user">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold font-sans text-secondary">
                    New Password <span className="text-muted-foreground font-normal">(leave blank to keep current)</span>
                  </label>
                  <div className="relative">
                    <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls + " pl-8 pr-9"}
                      placeholder="New password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-secondary transition-colors"
                    >
                      {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "addresses" && (
            <div className="space-y-4">
              {customer.addresses && customer.addresses.length > 0 ? (
                customer.addresses.map((addr, i) => (
                  <div key={i} className="rounded-lg border border-border p-4 space-y-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-semibold font-sans text-muted-foreground uppercase tracking-widest">
                        {addr.type ?? "shipping"} address
                      </span>
                      <span className="text-[10px] font-sans text-muted-foreground">#{i + 1}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin size={13} className="text-muted-foreground mt-0.5 flex-shrink-0" />
                      <p className="text-sm font-sans text-secondary leading-relaxed">
                        {[addr.street, addr.city, addr.state, addr.country, addr.zipCode]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground font-sans py-8 text-center">
                  No addresses saved.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer — only show save on details tab */}
        {tab === "details" && (
          <div className="flex items-center gap-3 px-6 py-4 border-t border-border bg-white flex-shrink-0">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-md border border-border text-sm font-semibold font-sans text-secondary hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => mutation.mutate()}
              disabled={!hasChanges || mutation.status === "pending"}
              className="flex-1 py-2.5 rounded-md bg-primary text-secondary text-sm font-semibold font-sans hover:bg-primary-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {mutation.status === "pending" && <Loader2 size={13} className="animate-spin" />}
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
