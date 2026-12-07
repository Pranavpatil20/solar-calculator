"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function ApiKeyPanel() {
  const { apiKey, refreshApiKey } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const masked =
    apiKey && apiKey.length > 12
      ? `${apiKey.slice(0, 10)}${"•".repeat(18)}${apiKey.slice(-4)}`
      : apiKey;

  async function handleCopy() {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleRegenerate() {
    if (
      !window.confirm(
        "Regenerate API key? The old key will stop working immediately."
      )
    ) {
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await refreshApiKey();
      setMessage("New API key generated. Use this key for all calculator API calls.");
      setVisible(true);
    } catch (err) {
      setError(err.message || "Failed to regenerate key");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Your API Key</h2>
          <p className="mt-1 text-sm text-slate-300">
            Required in the <code className="text-amber-300">X-API-Key</code> header
            for every <code className="text-amber-300">/api/calculate/</code> call.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1 overflow-x-auto rounded-xl border border-slate-600 bg-slate-950/70 px-4 py-3 font-mono text-sm text-emerald-300">
          {visible ? apiKey : masked || "No API key yet"}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="rounded-lg border border-slate-500 px-3 py-2 text-sm text-white hover:bg-white/10"
          >
            {visible ? "Hide" : "Show"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-slate-500 px-3 py-2 text-sm text-white hover:bg-white/10"
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRegenerate}
            className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-60"
          >
            {busy ? "Updating…" : "Regenerate"}
          </button>
        </div>
      </div>

      {message && <p className="mt-3 text-sm text-emerald-300">{message}</p>}
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
    </section>
  );
}
