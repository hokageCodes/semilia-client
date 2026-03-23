"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { updateProfile } from "../../../../lib/api/users";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, updateUser } = useStoreAuth();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) router.replace("/user-login?redirect=/account/profile");
  }, [isLoading, isLoggedIn, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updated = await updateProfile({ name: name.trim(), email: email.trim() });
      updateUser({ name: updated.name, email: updated.email });
      setFeedback({ type: "success", message: "Profile updated successfully." });
    } catch {
      setFeedback({ type: "error", message: "Failed to update profile. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setFeedback({ type: "error", message: "New passwords do not match." });
      return;
    }
    if (newPassword.length < 6) {
      setFeedback({ type: "error", message: "Password must be at least 6 characters." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await updateProfile({ password: newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({ type: "success", message: "Password changed successfully." });
    } catch {
      setFeedback({ type: "error", message: "Failed to change password. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/account" className="text-muted-foreground hover:text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <p className="text-[10px] font-sans font-semibold uppercase tracking-[0.35em] text-primary mb-0.5">My Account</p>
          <h1 className="font-serif text-2xl lg:text-3xl text-secondary">Profile</h1>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-lg mb-6 text-sm font-sans ${
          feedback.type === "success"
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-red-50 text-red-600 border border-red-200"
        }`}>
          {feedback.type === "success"
            ? <CheckCircle size={15} className="flex-shrink-0" />
            : <AlertCircle size={15} className="flex-shrink-0" />}
          {feedback.message}
        </div>
      )}

      {/* Profile info */}
      <form onSubmit={handleSaveInfo} className="bg-white border border-border rounded-xl p-6 mb-5 space-y-4">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-secondary/40 mb-2">Personal Info</h2>

        <div>
          <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary bg-white focus:outline-none focus:border-secondary/50 transition-colors"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary bg-white focus:outline-none focus:border-secondary/50 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 rounded-sm"
        >
          {saving && <Loader2 size={13} className="animate-spin" />}
          Save Changes
        </button>
      </form>

      {/* Change password */}
      <form onSubmit={handleChangePassword} className="bg-white border border-border rounded-xl p-6 space-y-4">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-secondary/40 mb-2">Change Password</h2>

        <div>
          <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Min. 6 characters"
            className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary bg-white focus:outline-none focus:border-secondary/50 transition-colors"
          />
        </div>

        <div>
          <label className="block font-sans text-xs font-medium text-secondary/60 mb-1.5">Confirm New Password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary bg-white focus:outline-none focus:border-secondary/50 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={saving || !newPassword || !confirmPassword}
          className="flex items-center gap-2 px-6 py-2.5 bg-secondary text-white font-sans text-[10px] uppercase tracking-widest hover:bg-secondary/90 transition-colors disabled:opacity-50 rounded-sm"
        >
          {saving && <Loader2 size={13} className="animate-spin" />}
          Update Password
        </button>
      </form>
    </div>
  );
}
