
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useAuth, type AuthUser } from "@/components/auth/AuthProvider";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

type LoginResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setError("");

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (!API_BASE_URL) {
      setError("The login server URL is not configured.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      if (!response.access_token || !response.user) {
        throw new Error("The server returned an invalid login response.");
      }

      login(response.access_token, response.user, rememberMe);

      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    if (!API_BASE_URL) {
      setError("The login server URL is not configured.");
      return;
    }

    window.location.href = `${API_BASE_URL.replace(/\/+$/, "")}/api/v1/auth/google`;
  };

  return (
    <main className="flex min-h-[calc(100vh-76px)] items-center justify-center bg-[#F8F7F0] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-4xl border border-[#E8E6D9] bg-white shadow-xl shadow-[#52643D]/10 lg:grid-cols-2">

        {/* Welcome Panel */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#52643D] p-12 text-white lg:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#9AB17A]/20" />

          <div className="relative z-10">
            <Link href="/" className="font-heading text-3xl font-semibold">
              CanteenHub
            </Link>

            <p className="mb-4 mt-16 text-xs font-bold uppercase tracking-[0.25em] text-[#E4DFB5]">
              Welcome back
            </p>

            <h1 className="font-heading text-5xl font-semibold leading-tight xl:text-6xl">
              Good food is just a few clicks away.
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/75">
              Sign in to discover campus canteens, explore popular meals,
              and enjoy convenient food ordering.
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
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <div className="mb-8 lg:hidden">
              <Link
                href="/"
                className="font-heading text-3xl font-semibold text-[#52643D]"
              >
                CanteenHub
              </Link>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#718653]">
                Welcome back to CanteenHub
              </p>

              <h2 className="font-heading text-5xl font-semibold text-[#303522]">
                Sign in
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777B6C]">
                Enter your account details to continue ordering your favorite
                campus meals.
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
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15 disabled:opacity-60"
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
                    required
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-[#E4E5D9] bg-[#FBFBF7] px-4 py-3 pr-16 text-sm text-[#303522] outline-none transition placeholder:text-[#A4A695] focus:border-[#718653] focus:ring-4 focus:ring-[#9AB17A]/15 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isSubmitting}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#718653] hover:text-[#52643D]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#626653]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={isSubmitting}
                    className="h-4 w-4 accent-[#52643D]"
                  />
                  Remember me
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-[#52643D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#52643D]/15 transition hover:-translate-y-0.5 hover:bg-[#3F4E30] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-[#E8E6D9]" />
              <span className="text-xs text-[#999B8D]">OR</span>
              <div className="h-px flex-1 bg-[#E8E6D9]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-full rounded-full border border-[#E4E5D9] bg-white px-6 py-3.5 text-sm font-bold text-[#52643D] transition hover:bg-[#F8F7F0] disabled:opacity-60"
            >
              Continue with Google
            </button>

            <p className="mt-7 text-center text-sm text-[#777B6C]">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="font-extrabold text-[#52643D] transition hover:text-[#718653]"
              >
                Create Account
              </Link>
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
