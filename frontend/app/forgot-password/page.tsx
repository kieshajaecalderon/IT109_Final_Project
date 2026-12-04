
"use client";

import { useState } from "react";
import Link from "next/link";

function CanteenHubLogo({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
          mobile
            ? "bg-[#9AB17A] text-[#303522]"
            : "bg-[#FBE8CE] text-[#52643D]"
        }`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-8"
          aria-hidden="true"
        >
          <path d="M7 20L24 8L41 20" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 20H37V39H11V20Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M9 20H39L36 27H12L9 20Z" fill="#FBE8CE" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 39V29H30V39" stroke="currentColor" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="24" cy="15" r="3" fill="#FBE8CE" />
          <path d="M19 19C19 16.5 21 15 24 15C27 15 29 16.5 29 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      <span
        className={`font-heading text-3xl font-semibold tracking-tight ${
          mobile ? "text-[#52643D]" : "text-white"
        }`}
      >
        Canteen
        <span className={mobile ? "text-[#718653]" : "text-[#E4DFB5]"}>
          Hub
        </span>
      </span>
    </Link>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setEmail(trimmedEmail);

    setMessage(
      "Your email is valid. Password reset will be available once the backend integration is ready."
    );
  };

  return (
    <main className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F0] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E8E6D9] bg-white shadow-xl shadow-[#52643D]/10 lg:grid-cols-2">

        {/* Welcome Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#52643D] p-12 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#9AB17A]/20" />

          <div className="relative z-10">
            <CanteenHubLogo />

            <p className="mb-4 mt-16 text-xs font-bold uppercase tracking-[0.25em] text-[#E4DFB5]">
              Account assistance
            </p>

            <h1 className="font-heading text-5xl font-semibold leading-tight xl:text-6xl">
              A fresh start is just one step away.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
              Forgot your password? Let's help you get back to enjoying your
              campus food experience.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/20 pt-6">
            <p className="font-heading text-2xl italic text-[#E4DFB5]">
              Good food, great days.
            </p>
            <p className="mt-2 text-xs text-white/50">
              © 2026 CanteenHub
            </p>
          </div>
        </section>

        {/* Reset Password Form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <div className="mb-10 lg:hidden">
              <CanteenHubLogo mobile />
            </div>

            <div className="mb-9">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
                Forgot your password?
              </p>

              <h2 className="font-heading text-5xl font-semibold text-[#303522]">
                Reset password
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777B6C]">
                Enter the email address associated with your account. We'll
                help you get back in.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-[#303522]"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3.5 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              {message && (
                <p
                  role="status"
                  className="rounded-xl border border-[#C3CC9B] bg-[#F3F5E9] px-4 py-3 text-sm leading-6 text-[#52643D]"
                >
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#52643D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:-translate-y-0.5 hover:bg-[#3F4E30] hover:shadow-xl"
              >
                Continue
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#777B6C]">
              Remember your password?{" "}
              <Link
                href="/login"
                className="font-extrabold text-[#52643D] transition hover:text-[#718653]"
              >
                Back to Login
              </Link>
            </p>

            <p className="mt-6 text-center font-heading text-lg italic text-[#718653] lg:hidden">
              Good food, great days.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
