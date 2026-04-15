"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useStoreAuth } from "../../../../lib/StoreAuthContext";
import { updateProfile, deleteAccount } from "../../../../lib/api/users";
import { toastSuccess, toastError } from "../../../../lib/toast";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading, updateUser, logout } = useStoreAuth();

  useEffect(() => {
    if (!isLoading && !isLoggedIn) router.replace("/user-login?redirect=/account/profile");
  }, [isLoading, isLoggedIn, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState("");
  const [deleting, setDeleting] = useState(false);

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

  async function handleSaveInfo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile({ name: name.trim(), email: email.trim() });
      updateUser({ name: updated.name, email: updated.email });
      toastSuccess("Profile updated.");
    } catch (err) {
      toastError(err, "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toastError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toastError("Password must be at least 6 characters.");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ password: newPassword });
      setNewPassword("");
      setConfirmPassword("");
      toastSuccess("Password changed successfully.");
    } catch (err) {
      toastError(err, "Failed to change password. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user || deleteConfirmEmail.trim().toLowerCase() !== user.email.toLowerCase()) return;
    setDeleting(true);
    try {
      await deleteAccount();
      logout();
      router.replace("/");
    } catch (err) {
      toastError(err, "Could not delete account. Please try again.");
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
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
      <form onSubmit={handleChangePassword} className="bg-white border border-border rounded-xl p-6 mb-5 space-y-4">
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

      {/* Danger zone */}
      <div className="bg-white border border-red-100 rounded-xl p-6">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-red-400 mb-1">Danger Zone</h2>
        <p className="font-sans text-xs text-secondary/50 mb-4">
          Permanently delete your account and all associated data. This cannot be undone.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 border border-red-200 text-red-500 font-sans text-[10px] uppercase tracking-widest hover:bg-red-50 transition-colors rounded-sm"
        >
          <Trash2 size={13} />
          Delete My Account
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-serif text-xl text-secondary mb-2">Delete your account?</h3>
            <p className="font-sans text-sm text-secondary/55 leading-relaxed mb-5">
              This will permanently erase your account and all your data. To confirm, type your email address below.
            </p>
            <input
              type="email"
              value={deleteConfirmEmail}
              onChange={(e) => setDeleteConfirmEmail(e.target.value)}
              placeholder={user.email}
              className="w-full px-3.5 py-2.5 border border-border rounded-lg font-sans text-sm text-secondary bg-white focus:outline-none focus:border-red-300 transition-colors mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmEmail(""); }}
                className="flex-1 py-2.5 border border-border text-secondary font-sans text-[10px] uppercase tracking-widest hover:bg-muted transition-colors rounded-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting || deleteConfirmEmail.trim().toLowerCase() !== user.email.toLowerCase()}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white font-sans text-[10px] uppercase tracking-widest hover:bg-red-600 transition-colors disabled:opacity-40 rounded-sm"
              >
                {deleting && <Loader2 size={13} className="animate-spin" />}
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
