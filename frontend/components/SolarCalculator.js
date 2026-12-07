"use client";

import { useState } from "react";
import { calculateSolar } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function ResultCard({ label, value, tone = "orange" }) {
  const tones = {
    orange: "bg-orange-50 text-orange-600 border-orange-100",
    teal: "bg-sky-50 text-sky-700 border-sky-100",
  };
  return (
    <div className={`rounded-xl border p-4 ${tones[tone]}`}>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 text-sm font-medium text-slate-600">{label}</div>
    </div>
  );
}

export default function SolarCalculator() {
  const { apiKey } = useAuth();
  const [rooftopArea, setRooftopArea] = useState("1000");
  const [monthlyConsumption, setMonthlyConsumption] = useState("500");
  const [consumerType, setConsumerType] = useState("Commercial");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!apiKey) {
        throw new Error("API key missing. Generate one above before calculating.");
      }
      const data = await calculateSolar({
        apiKey,
        rooftopArea,
        monthlyConsumption,
        consumerType,
      });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message || "Calculation failed");
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.solar_system_analysis;
  const impact = result?.environmental_impact_25_years;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-amber-400/30">
          Solar Calculator
        </span>
        <h1 className="mt-4 text-3xl font-bold text-white sm:text-4xl">
          Rooftop <span className="text-amber-400">Solar Calculator</span>
        </h1>
        <p className="mt-2 text-slate-300">
          For rooftop areas less than 1,00,000 sq. ft.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl bg-white p-6 shadow-xl shadow-black/20"
      >
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-800">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-500" />
          Input Parameters
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Rooftop Area
            <div className="relative mt-1.5">
              <input
                type="number"
                min="1"
                max="100000"
                step="any"
                required
                value={rooftopArea}
                onChange={(e) => setRooftopArea(e.target.value)}
                placeholder="e.g. 10,000"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-16 text-slate-900 outline-none ring-amber-400 focus:ring-2"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400">
                sq. ft.
              </span>
            </div>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Monthly Consumption
            <div className="relative mt-1.5">
              <input
                type="number"
                min="1"
                step="any"
                required
                value={monthlyConsumption}
                onChange={(e) => setMonthlyConsumption(e.target.value)}
                placeholder="e.g. 900"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-14 text-slate-900 outline-none ring-amber-400 focus:ring-2"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400">
                kWh
              </span>
            </div>
          </label>
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-700">
          Type Of Consumer
          <select
            value={consumerType}
            onChange={(e) => setConsumerType(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none ring-amber-400 focus:ring-2"
          >
            <option value="Commercial">Commercial — ₹18 / kWh</option>
            <option value="Industrial">Industrial — ₹10 / kWh</option>
          </select>
        </label>

        <button
          type="submit"
          disabled={loading || !apiKey}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e3a5f] px-4 py-3.5 text-base font-semibold text-white transition hover:bg-[#274b78] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Calculating…" : "Calculate Solar Potential"}
        </button>

        {!apiKey && (
          <p className="mt-3 text-center text-sm text-amber-700">
            Generate or load your API key above first — the calculator API rejects
            requests without it.
          </p>
        )}
        {error && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}
      </form>

      {analysis && impact && (
        <div className="mt-6 space-y-5">
          <section className="rounded-2xl bg-white p-6 shadow-xl shadow-black/20">
            <h3 className="mb-4 text-lg font-semibold text-slate-800">
              Solar System Analysis
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                label="Solar Capacity"
                value={analysis.solar_capacity_display}
              />
              <ResultCard
                label="Annual Generation"
                value={analysis.annual_generation_display}
              />
              <ResultCard
                label="Monthly Generation"
                value={analysis.monthly_generation_display}
              />
              <ResultCard
                label="Annual Savings"
                value={analysis.annual_savings_display}
              />
            </div>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-xl shadow-black/20">
            <h3 className="mb-4 text-lg font-semibold text-slate-800">
              Environmental Impact{" "}
              <span className="text-sm font-normal text-slate-500">
                (over 25 years)
              </span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                tone="teal"
                label="kWh Lifetime Production"
                value={impact.kwh_lifetime_production_display}
              />
              <ResultCard
                tone="teal"
                label="Tonnes CO₂ Avoided"
                value={impact.tonnes_co2_avoided_display}
              />
              <ResultCard
                tone="teal"
                label="Litres Water Saved"
                value={impact.litres_water_saved_display}
              />
              <ResultCard
                tone="teal"
                label="Trees Planted Equivalent"
                value={impact.trees_planted_equivalent_display}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
            <h4 className="mb-2 font-semibold text-white">Important Notes</h4>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                The computation is merely indicative. Location-to-location
                variations may occur in generation.
              </li>
              <li>
                Even if rooftop area is insufficient or demand exceeds 1MW, you
                can purchase renewable electricity through Open Access.
              </li>
              <li>
                Results are based on standard solar irradiation values and may
                vary based on actual site conditions.
              </li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
