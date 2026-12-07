"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import ApiKeyPanel from "@/components/ApiKeyPanel";
import SolarCalculator from "@/components/SolarCalculator";

export default function HomePage() {
  const router = useRouter();
  const { user, loading, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-slate-300">Loading…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <header className="mx-auto mb-8 flex w-full max-w-5xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt=""
              className="h-11 w-11 rounded-full ring-2 ring-amber-400/50"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500 font-bold text-slate-900">
              {(user?.first_name || user?.email || "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-semibold text-white">
              {user?.first_name
                ? `${user.first_name} ${user.last_name || ""}`.trim()
                : user?.email}
            </p>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10"
        >
          Sign out
        </button>
      </header>

      <div className="mx-auto mb-8 w-full max-w-5xl">
        <ApiKeyPanel />
      </div>

      <SolarCalculator />
    </main>
  );
}
