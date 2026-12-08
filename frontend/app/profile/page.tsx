
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api/client";

type ProfileDetails = {
  first_name?: string | null;
  last_name?: string | null;
  phone_number?: string | null;
  avatar_url?: string | null;
};

type ProfileResponse = {
  message?: string;
  data?: {
    id?: number;
    name?: string;
    email?: string;
    profile?: ProfileDetails | null;
  };
};

export default function ProfilePage() {
  const {
    token,
    user,
    updateUser,
    isLoading: isAuthLoading,
  } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const loadProfile = useCallback(async () => {
    if (!token) return;

    setIsLoadingProfile(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest<ProfileResponse>("/profile", {
        method: "GET",
        token,
        cache: "no-store",
      });

      const profile = response.data?.profile;
      const nameParts = (response.data?.name || user?.name || "").split(" ");

      setFirstName(profile?.first_name ?? nameParts[0] ?? "");
      setLastName(profile?.last_name ?? nameParts.slice(1).join(" "));
      setPhoneNumber(profile?.phone_number ?? "");
      setEmail(response.data?.email ?? user?.email ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your profile. Please try again."
      );
    } finally {
      setIsLoadingProfile(false);
    }
  }, [token, user?.name, user?.email]);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!token) {
      setIsLoadingProfile(false);
      return;
    }

    void loadProfile();
  }, [token, isAuthLoading, loadProfile, reloadKey]);

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedPhone = phoneNumber.trim();

    if (!trimmedFirstName || !trimmedLastName) {
      setError("Please enter your first and last name.");
      return;
    }

    setIsSaving(true);

    try {
      await apiRequest<ProfileResponse>("/profile", {
        method: "PUT",
        token,
        body: JSON.stringify({
          first_name: trimmedFirstName,
          last_name: trimmedLastName,
          phone_number: trimmedPhone || null,
        }),
      });

      setFirstName(trimmedFirstName);
      setLastName(trimmedLastName);
      setPhoneNumber(trimmedPhone);

      // Keep the shared authentication user and navbar name updated.
      updateUser({
        name: `${trimmedFirstName} ${trimmedLastName}`.trim(),
      });

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save your changes. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  const displayName =
    `${firstName} ${lastName}`.trim() || user?.name || "Customer";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  if (isAuthLoading || (token && isLoadingProfile)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7F0] px-6">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E4DFB5] border-t-[#52643D]" />
          <p className="mt-4 text-sm text-[#77796D]">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7F0] px-6">
        <div className="max-w-md rounded-3xl border border-[#E8E6D9] bg-white p-8 text-center">
          <h1 className="font-heading text-3xl font-semibold text-[#303522]">
            Sign in required
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#77796D]">
            Please sign in to view and manage your customer profile.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3f4e30]"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7F0] px-6 py-12 text-[#303522] md:py-16">
      <div className="mx-auto max-w-5xl">
        {/* Page Heading */}
        <div className="mb-9">
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[#718653] transition hover:text-[#52643D]"
          >
            ← Back to Dashboard
          </Link>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#718653]">
            Account Settings
          </p>

          <h1 className="mt-2 font-heading text-4xl font-semibold md:text-5xl">
            My Profile
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-[#77796D]">
            View and manage your personal information and account details.
          </p>
        </div>

        {/* Profile Header */}
        <section className="mb-7 rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#E4DFB5] text-2xl font-bold text-[#52643D]">
              {initials || "C"}
            </div>

            <div className="text-center sm:text-left">
              <p className="font-heading text-3xl font-semibold">
                {displayName}
              </p>
              <p className="mt-1 text-sm text-[#77796D]">
                {email || "No email available"}
              </p>
              <p className="mt-3 inline-flex rounded-full bg-[#F1F3E9] px-3 py-1 text-xs font-bold capitalize text-[#52643D]">
                Customer Account
              </p>
            </div>
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setReloadKey((current) => current + 1)}
              className="shrink-0 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <p
            role="status"
            className="mb-6 rounded-2xl border border-[#C3CC9B] bg-[#F1F3E9] p-4 text-sm font-medium text-[#52643D]"
          >
            {success}
          </p>
        )}

        {/* Personal Information */}
        <section className="rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
              Personal Details
            </p>

            <h2 className="mt-2 font-heading text-2xl font-semibold">
              Personal Information
            </h2>

            <p className="mt-2 text-sm text-[#858875]">
              Update the information associated with your account.
            </p>
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="grid gap-5 sm:grid-cols-2">
              {/* First Name */}
              <div>
                <label
                  htmlFor="firstName"
                  className="text-sm font-semibold text-[#626653]"
                >
                  First Name
                </label>

                <input
                  id="firstName"
                  type="text"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="Enter your first name"
                  required
                  maxLength={100}
                  className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#718653] focus:ring-2 focus:ring-[#C3CC9B]/40"
                />
              </div>

              {/* Last Name */}
              <div>
                <label
                  htmlFor="lastName"
                  className="text-sm font-semibold text-[#626653]"
                >
                  Last Name
                </label>

                <input
                  id="lastName"
                  type="text"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Enter your last name"
                  required
                  maxLength={100}
                  className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#718653] focus:ring-2 focus:ring-[#C3CC9B]/40"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-[#626653]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  className="mt-2 w-full cursor-not-allowed rounded-xl border border-[#E8E6D9] bg-[#F8F7F0] px-4 py-3 text-sm text-[#858875] outline-none"
                />

                <p className="mt-2 text-xs text-[#858875]">
                  Your email address is managed through your login account.
                </p>
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phoneNumber"
                  className="text-sm font-semibold text-[#626653]"
                >
                  Mobile Number
                </label>

                <input
                  id="phoneNumber"
                  type="tel"
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  placeholder="09XXXXXXXXX"
                  maxLength={20}
                  className="mt-2 w-full rounded-xl border border-[#E0E1D7] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#718653] focus:ring-2 focus:ring-[#C3CC9B]/40"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#ECEBE2] pt-6">
              <button
                type="button"
                onClick={() => {
                  void loadProfile();
                }}
                disabled={isSaving}
                className="rounded-full border border-[#D8DCCB] px-6 py-3 text-sm font-bold text-[#626653] transition hover:bg-[#F8F7F0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset Changes
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3f4e30] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </section>

        {/* Account Information */}
        <section className="mt-7 rounded-3xl border border-[#E8E6D9] bg-white p-6 shadow-sm md:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#718653]">
            Account
          </p>

          <h2 className="mt-2 font-heading text-2xl font-semibold">
            Account Information
          </h2>

          <div className="mt-6 divide-y divide-[#ECEBE2]">
            <div className="flex flex-wrap justify-between gap-2 py-4">
              <span className="text-sm text-[#77796D]">Account ID</span>
              <span className="text-sm font-semibold text-[#303522]">
                {user?.id ?? "—"}
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-2 py-4">
              <span className="text-sm text-[#77796D]">Account Role</span>
              <span className="text-sm font-semibold capitalize text-[#303522]">
                {user?.roles?.join(", ") || "Customer"}
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-2 py-4">
              <span className="text-sm text-[#77796D]">Email Address</span>
              <span className="break-all text-sm font-semibold text-[#303522]">
                {email || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Navigation */}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/orders"
            className="rounded-full border border-[#D8DCCB] bg-white px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#F1F3E9]"
          >
            My Orders →
          </Link>

          <Link
            href="/cart"
            className="rounded-full border border-[#D8DCCB] bg-white px-6 py-3 text-sm font-bold text-[#52643D] transition hover:bg-[#F1F3E9]"
          >
            My Cart →
          </Link>
        </div>
      </div>
    </main>
  );
}
