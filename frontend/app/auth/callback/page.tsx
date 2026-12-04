
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api/client";
import { useAuth, type AuthUser } from "@/components/auth/AuthProvider";

type GoogleExchangeResponse = {
  message: string;
  token_type: string;
  access_token: string;
  user: AuthUser;
};

export default function GoogleCallbackPage() {
  const router = useRouter();
  const { login } = useAuth();

  const hasProcessed = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const completeGoogleLogin = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      // Remove the temporary code from the browser address bar.
      window.history.replaceState({}, "", "/auth/callback");

      if (!code) {
        setError("Google authentication code is missing. Please try again.");
        return;
      }

      try {
        const response = await apiRequest<GoogleExchangeResponse>(
          "/auth/google/exchange",
          {
            method: "POST",
            body: JSON.stringify({ code }),
          }
        );

        if (!response.access_token || !response.user) {
          throw new Error("The authentication server returned an invalid response.");
        }

        login(response.access_token, response.user);

        router.replace("/");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Google login failed. Please try again."
        );
      }
    };

    completeGoogleLogin();
  }, [login, router]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F8F7F0] px-6">
      <div className="w-full max-w-md rounded-3xl border border-[#E8E6D9] bg-white p-10 text-center shadow-lg">
        {error ? (
          <>
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-600">
              !
            </div>

            <h1 className="font-heading text-3xl font-semibold text-[#303522]">
              Login Unsuccessful
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#626653]">
              {error}
            </p>

            <button
              type="button"
              onClick={() => router.replace("/login")}
              className="mt-7 rounded-full bg-[#52643D] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3f4e30]"
            >
              Return to Login
            </button>
          </>
        ) : (
          <>
            <div className="mx-auto mb-6 h-12 w-12 animate-spin rounded-full border-4 border-[#E4DFB5] border-t-[#52643D]" />

            <h1 className="font-heading text-3xl font-semibold text-[#303522]">
              Completing Your Login
            </h1>

            <p className="mt-3 text-sm text-[#626653]">
              Please wait while we securely connect your Google account to CanteenHub.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
