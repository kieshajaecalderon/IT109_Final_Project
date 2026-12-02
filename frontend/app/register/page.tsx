
"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^09\d{9}$/.test(phone)) {
      setError("Please enter a valid 11-digit Philippine mobile number starting with 09.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setError("Please agree to the Terms and Conditions to continue.");
      return;
    }

    setMessage(
      "Your details are valid. Account registration will be connected once the backend registration API is ready."
    );
  };

  const Logo = () => (
    <a href="/" className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBE8CE] text-[#52643D]">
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

      <span className="font-heading text-3xl font-semibold tracking-tight">
        Canteen<span className="text-[#E4DFB5]">Hub</span>
      </span>
    </a>
  );

  return (
    <main className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F0] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#E8E6D9] bg-white shadow-xl shadow-[#52643D]/10 lg:grid-cols-2">

        {/* Welcome Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#52643D] p-12 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#9AB17A]/20" />

          <div className="relative z-10">
            <Logo />

            <p className="mb-4 mt-16 text-xs font-bold uppercase tracking-[0.25em] text-[#E4DFB5]">
              Join our campus community
            </p>

            <h1 className="font-heading text-5xl font-semibold leading-tight xl:text-6xl">
              Your next favorite meal starts here.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
              Create your account and discover convenient food ordering from
              your campus canteens.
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

        {/* Registration Form */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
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
            </div>

            <div className="mb-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
                Become part of CanteenHub
              </p>

              <h2 className="font-heading text-5xl font-semibold text-[#303522]">
                Create account
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777B6C]">
                Sign up to start exploring and ordering your favorite campus meals.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="fullName" className="mb-2 block text-sm font-bold text-[#303522]">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#303522]">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                />
              </div>

              <div>
                <label htmlFor="phone" className="mb-2 block text-sm font-bold text-[#303522]">
                  Mobile Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={11}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="09XXXXXXXXX"
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-bold text-[#303522]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 pr-16 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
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

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-bold text-[#303522]">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 pr-16 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#718653] hover:text-[#52643D]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 py-1 text-sm leading-5 text-[#626653]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#52643D]"
                />
                <span>
                  I agree to the{" "}
                  <span className="font-bold text-[#52643D]">
                    Terms and Conditions
                  </span>{" "}
                  and Privacy Policy.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              {message && (
                <p role="status" className="rounded-xl border border-[#C3CC9B] bg-[#F3F5E9] px-4 py-3 text-sm leading-6 text-[#52643D]">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-full bg-[#52643D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:-translate-y-0.5 hover:bg-[#3F4E30] hover:shadow-xl"
              >
                Create Account
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#777B6C]">
              Already have an account?{" "}
              <a href="/login" className="font-extrabold text-[#52643D] transition hover:text-[#718653]">
                Sign In
              </a>
            </p>

            <p className="mt-5 text-center font-heading text-lg italic text-[#718653] lg:hidden">
              Good food, great days.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
