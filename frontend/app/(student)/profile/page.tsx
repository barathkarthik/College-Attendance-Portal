"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  GraduationCap,
  BookOpen,
  Calendar,
  Edit2,
  Lock,
  X,
  Camera,
} from "lucide-react";
import {
  fetchProfile,
  updateProfile,
  changePassword,
  uploadProfilePhoto,
  getFileUrl,
  type Profile,
} from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";

export default function ProfilePage() {
  const { role } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState(false);
  const [emailValue, setEmailValue] = useState("");
  const [contactValue, setContactValue] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  const [passwordModal, setPasswordModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    if (role !== "student") {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProfile();
      setProfile(res.data);
      setEmailValue(res.data.email);
      setContactValue(res.data.contactNumber ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [role]);

  const handleSaveProfile = async () => {
    if (!profile) return;
    setEditLoading(true);
    setError(null);
    try {
      const res = await updateProfile({
        email: emailValue.trim(),
        contactNumber: contactValue.trim() || null,
      });
      setProfile(res.data);
      setEditEmail(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update profile");
    } finally {
      setEditLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }
    setPasswordLoading(true);
    try {
      await changePassword({ oldPassword, newPassword });
      setPasswordModal(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      setPasswordError(e instanceof Error ? e.message : "Failed to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image (JPEG or PNG)");
      return;
    }
    setPhotoUploading(true);
    setError(null);
    try {
      const res = await uploadProfilePhoto(file);
      setProfile((p) => (p ? { ...p, profilePhotoUrl: res.url } : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setPhotoUploading(false);
      e.target.value = "";
    }
  };

  if (role !== "student" && !loading) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-gray-500">
          Profile is available for students only.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-gray-500">Loading profile...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-2xl space-y-6"
    >
      <div>
        <p className="text-[13px] text-gray-400">
          Home <span className="mx-1.5 text-gray-300">/</span> Profile
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
          Profile
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account and academic information.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Profile Summary Card */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Photo placeholder */}
          <div className="flex shrink-0 flex-col items-center gap-2">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={photoUploading}
              className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-gray-200 bg-gray-100 transition-colors hover:border-[#E50914]/50 hover:bg-gray-50 disabled:opacity-50"
            >
              {profile.profilePhotoUrl ? (
                <img
                  src={getFileUrl(profile.profilePhotoUrl)}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-10 w-10 text-gray-400" />
              )}
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                {photoUploading ? (
                  <span className="h-1 w-12 overflow-hidden rounded-full bg-white">
                    <span className="block h-full animate-pulse bg-[#E50914]" style={{ width: "60%" }} />
                  </span>
                ) : (
                  <Camera className="h-6 w-6 text-white" />
                )}
              </span>
            </button>
            <span className="text-[11px] text-gray-500">
              {photoUploading ? "Uploading..." : "Click to upload"}
            </span>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{profile.name}</h2>
              <p className="text-sm text-gray-500">{profile.studentId}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gray-400" />
                {editEmail ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      type="email"
                      value={emailValue}
                      onChange={(e) => setEmailValue(e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                      placeholder="email@college.edu"
                    />
                    <input
                      type="tel"
                      value={contactValue}
                      onChange={(e) => setContactValue(e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                      placeholder="Contact number"
                    />
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={editLoading}
                      className="rounded-lg bg-[#E50914] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#c40812] disabled:opacity-50"
                    >
                      {editLoading ? "Saving..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditEmail(false);
                        setEmailValue(profile.email);
                        setContactValue(profile.contactNumber ?? "");
                      }}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <span className="text-gray-700">{profile.email}</span>
                    {profile.contactNumber && (
                      <span className="text-gray-500">• {profile.contactNumber}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditEmail(true)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-[#E50914] hover:underline"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPasswordModal(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <Lock className="h-4 w-4" />
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Academic Info Card */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
          <GraduationCap className="h-4 w-4 text-[#E50914]" />
          Academic Information
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
            <BookOpen className="h-5 w-5 text-[#E50914]" />
            <div>
              <p className="text-xs font-medium text-gray-500">Branch</p>
              <p className="font-medium text-gray-900">{profile.branch}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
            <GraduationCap className="h-5 w-5 text-[#E50914]" />
            <div>
              <p className="text-xs font-medium text-gray-500">Semester</p>
              <p className="font-medium text-gray-900">{profile.semester || "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
            <Calendar className="h-5 w-5 text-[#E50914]" />
            <div>
              <p className="text-xs font-medium text-gray-500">Academic Year</p>
              <p className="font-medium text-gray-900">{profile.academicYear || "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50/50 p-4">
            <GraduationCap className="h-5 w-5 text-[#E50914]" />
            <div>
              <p className="text-xs font-medium text-gray-500">CGPA</p>
              <p className="font-medium text-gray-900">{profile.cgpa > 0 ? profile.cgpa.toFixed(2) : "—"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {passwordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Change Password</h3>
              <button
                type="button"
                onClick={() => {
                  setPasswordModal(false);
                  setPasswordError(null);
                }}
                className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {passwordError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {passwordError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                  placeholder="At least 6 characters"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPasswordModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={passwordLoading || !oldPassword || !newPassword}
                className="rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white hover:bg-[#c40812] disabled:opacity-50"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
