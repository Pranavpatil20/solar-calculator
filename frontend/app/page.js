"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, loading, loginWithGoogle } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/home");
    }
  }, [loading, isAuthenticated, router]);

  async function handleSuccess(response) {
    try {
      await loginWithGoogle(response.credential);
      router.push("/home");
    } catch (err) {
      alert(err.message || "Google sign-in failed");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-300">Loading…</p>
      </main>
    );
  }

  const hasGoogleClient = Boolean(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-slate-900">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden>
              <circle cx="12" cy="12" r="4" />
              <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="12" y1="2" x2="12" y2="5" />
                <line x1="12" y1="19" x2="12" y2="22" />
                <line x1="2" y1="12" x2="5" y2="12" />
                <line x1="19" y1="12" x2="22" y2="12" />
                <line x1="4.9" y1="4.9" x2="7" y2="7" />
                <line x1="17" y1="17" x2="19.1" y2="19.1" />
                <line x1="4.9" y1="19.1" x2="7" y2="17" />
                <line x1="17" y1="7" x2="19.1" y2="4.9" />
              </g>
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white">Solar Calculator</h1>
          <p className="mt-2 text-slate-300">
            Sign in with Google to use the rooftop solar calculator and manage
            your personal API key.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          {hasGoogleClient ? (
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => alert("Google sign-in was cancelled or failed")}
              theme="filled_blue"
              size="large"
              shape="pill"
              text="signin_with"
              width="320"
            />
          ) : (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
              Set <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in{" "}
              <code>frontend/.env.local</code> to enable Google Sign-In.
            </div>
          )}
        </div>

        <ul className="mt-8 space-y-2 text-sm text-slate-400">
          <li>• Login using Google only</li>
          <li>• Kalpa Power–matching solar numbers</li>
          <li>• Per-user API key for the public REST API</li>
        </ul>
      </div>
    </main>
  );
}
