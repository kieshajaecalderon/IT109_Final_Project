"use client";

import { useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setMessage(
      "Your details are valid. Email and password authentication is not yet connected to the backend."
    );
  };

  const handleGoogleLogin = () => {
    setError("");
    setMessage("");
    setGoogleLoading(true);

    window.location.assign(
      `${API_BASE_URL}/api/v1/auth/google`
    );
  };

  return (
    <main className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F0] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E8E6D9] bg-white shadow-xl shadow-[#52643D]/10 lg:grid-cols-2">

        {/* Left Welcome Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#52643D] p-12 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#9AB17A]/20" />

          <div className="relative z-10">
            {/* CanteenHub Logo */}
            <a href="/" className="mb-12 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBE8CE] text-[#52643D]">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <path
                    d="M7 20L24 8L41 20"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11 20H37V39H11V20Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 20H39L36 27H12L9 20Z"
                    fill="#FBE8CE"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M18 39V29H30V39"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                  />
                  <circle cx="24" cy="15" r="3" fill="#FBE8CE" />
                  <path
                    d="M19 19C19 16.5 21 15 24 15C27 15 29 16.5 29 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <span className="font-heading text-3xl font-semibold tracking-tight">
                Canteen<span className="text-[#E4DFB5]">Hub</span>
              </span>
            </a>

            <p className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-[#E4DFB5]">
              Welcome back
            </p>

            <h1 className="font-heading text-5xl font-semibold leading-tight xl:text-6xl">
              Your campus favorites are just a few clicks away.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
              Discover campus canteens, order your favorite meals, and enjoy
              convenient food delivery around campus.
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

        {/* Login Form */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <a href="/" className="mb-9 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#9AB17A] text-[#303522]">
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

              <span className="font-heading text-3xl font-semibold text-[#52643D]">
                Canteen<span className="text-[#718653]">Hub</span>
              </span>
            </a>

            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
                Your campus food companion
              </p>

              <h2 className="font-heading text-5xl font-semibold text-[#303522]">
                Welcome back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777B6C]">
                Sign in to continue exploring your favorite campus meals.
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
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3.5 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-[#303522]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3.5 pr-16 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#718653] hover:text-[#52643D]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#626653]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-[#52643D]"
                  />
                  Remember me
                </label>

                <a
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#718653] transition hover:text-[#52643D]"
                >
                  Forgot password?
                </a>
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
                Sign In
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E8E6D9]" />
              <span className="text-xs font-semibold text-[#A0A291]">OR</span>
              <div className="h-px flex-1 bg-[#E8E6D9]" />
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-[#E4E5D9] bg-white px-6 py-3.5 text-sm font-bold text-[#303522] transition hover:border-[#9AB17A] hover:bg-[#F8F7F0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.72 5.99c4.5-4.16 7.08-10.3 7.08-17.64Z" transform="translate(0 -1)" />
                <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1-.75-4.59c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.56 2.56 10.78l7.97-6.19Z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.81l-7.72-5.99c-2.14 1.45-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)" />
              </svg>

              {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
            </button>

            <p className="mt-8 text-center text-sm text-[#777B6C]">
              Don&apos;t have an account?{" "}
              <a
                href="/register"
                className="font-extrabold text-[#52643D] transition hover:text-[#718653]"
              >
                Create an account
              </a>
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
