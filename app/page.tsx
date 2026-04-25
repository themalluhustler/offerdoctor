"use client";

import { useMemo, useState } from "react";
import type { DiagnoseInput, DiagnoseOutput } from "@/lib/schema";

type FormState = {
  productName: string;
  sellingPrice: string;
  totalLandedCost: string;
  buyerType: string;
  canBuyMultipleUnits: "yes" | "no";
  competitorPrice: string;
  currentAov: string;
  currentRto: string;
  currentPrepaid: string;
  currentCpp: string;
  currentConversionRate: string;
};

const defaultForm: FormState = {
  productName: "",
  sellingPrice: "",
  totalLandedCost: "",
  buyerType: "",
  canBuyMultipleUnits: "yes",
  competitorPrice: "",
  currentAov: "",
  currentRto: "",
  currentPrepaid: "",
  currentCpp: "",
  currentConversionRate: "",
};

const pearlGiftExample: FormState = {
  productName: "Pearl Gift Kit",
  sellingPrice: "1499",
  totalLandedCost: "420",
  buyerType: "Gift buyer for birthdays/anniversaries",
  canBuyMultipleUnits: "no",
  competitorPrice: "1299",
  currentAov: "1540",
  currentRto: "32",
  currentPrepaid: "18",
  currentCpp: "380",
  currentConversionRate: "1.7",
};

const pushupExample: FormState = {
  productName: "Push-Up Board",
  sellingPrice: "1999",
  totalLandedCost: "610",
  buyerType: "Fitness-focused men 20-35",
  canBuyMultipleUnits: "yes",
  competitorPrice: "1899",
  currentAov: "2100",
  currentRto: "21",
  currentPrepaid: "24",
  currentCpp: "520",
  currentConversionRate: "2.1",
};

const badges = (result: DiagnoseOutput) => [
  { label: "Best Offer", value: result.diagnosis.bestOfferType },
  { label: "Avoid This", value: result.diagnosis.avoidOffer },
  { label: "Confidence", value: result.diagnosis.confidence },
];

export default function Home() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnoseOutput | null>(null);

  const summaryBadges = useMemo(() => (result ? badges(result) : []), [result]);

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toNumber = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    const numeric = Number(trimmed);
    return Number.isFinite(numeric) ? numeric : undefined;
  };

  const buildPayload = (): DiagnoseInput | null => {
    const required = {
      productName: form.productName.trim(),
      sellingPrice: toNumber(form.sellingPrice),
      totalLandedCost: toNumber(form.totalLandedCost),
      buyerType: form.buyerType.trim(),
      canBuyMultipleUnits: form.canBuyMultipleUnits === "yes",
    };

    if (
      !required.productName ||
      !required.buyerType ||
      required.sellingPrice === undefined ||
      required.totalLandedCost === undefined
    ) {
      return null;
    }

    return {
      ...required,
      competitorPrice: toNumber(form.competitorPrice),
      currentAov: toNumber(form.currentAov),
      currentRto: toNumber(form.currentRto),
      currentPrepaid: toNumber(form.currentPrepaid),
      currentCpp: toNumber(form.currentCpp),
      currentConversionRate: toNumber(form.currentConversionRate),
    };
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const payload = buildPayload();
    if (!payload) {
      setError("Please fill all required inputs with valid numbers.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to diagnose offer.");
      }

      if (!data.diagnosis || !data.recommendedOfferStack) {
        throw new Error("JSON parsing failed for model response.");
      }

      setResult(data as DiagnoseOutput);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-8">
      <header className="mb-6">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Offer Doctor</h1>
        <p className="mt-2 text-base text-slate-600">
          Stop guessing your offer. Get the right offer stack for your product.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="card h-fit">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Product Name *</label>
              <input className="input" value={form.productName} onChange={(e) => updateField("productName", e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Selling Price (₹) *</label>
                <input className="input" inputMode="decimal" value={form.sellingPrice} onChange={(e) => updateField("sellingPrice", e.target.value)} />
              </div>
              <div>
                <label className="label">Total Landed Cost (₹) *</label>
                <input className="input" inputMode="decimal" value={form.totalLandedCost} onChange={(e) => updateField("totalLandedCost", e.target.value)} />
              </div>
            </div>

            <div>
              <label className="label">Buyer Type *</label>
              <input className="input" value={form.buyerType} onChange={(e) => updateField("buyerType", e.target.value)} placeholder="e.g. Working women 25-40" />
            </div>

            <div>
              <label className="label">Can one customer logically buy multiple units? *</label>
              <select className="input" value={form.canBuyMultipleUnits} onChange={(e) => updateField("canBuyMultipleUnits", e.target.value as "yes" | "no")}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>

            <button
              type="button"
              className="text-sm font-semibold text-slate-700 underline decoration-brand decoration-2 underline-offset-4"
              onClick={() => setShowAdvanced((prev) => !prev)}
            >
              {showAdvanced ? "Hide" : "Show"} advanced inputs
            </button>

            {showAdvanced && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["competitorPrice", "Competitor Price"],
                  ["currentAov", "Current AOV"],
                  ["currentRto", "Current RTO %"],
                  ["currentPrepaid", "Current Prepaid %"],
                  ["currentCpp", "Current CPP"],
                  ["currentConversionRate", "Current Conversion %"],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="label">{label}</label>
                    <input
                      className="input"
                      inputMode="decimal"
                      value={form[key as keyof FormState]}
                      onChange={(e) => updateField(key as keyof FormState, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium" onClick={() => setForm(pearlGiftExample)}>
                Example: Pearl Gift Kit
              </button>
              <button type="button" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium" onClick={() => setForm(pushupExample)}>
                Example: Push-Up Board
              </button>
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-brand px-4 py-3 font-semibold text-slate-900 transition hover:brightness-95 disabled:opacity-70">
              {loading ? "Diagnosing your offer..." : "Diagnose Offer"}
            </button>

            {error && <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </form>
        </div>

        <div className="space-y-4">
          {!result && !loading && (
            <div className="card text-sm text-slate-600">
              Fill the form and run diagnosis. Your output cards will appear here.
            </div>
          )}

          {result && (
            <>
              <div className="card flex flex-wrap gap-2">
                {summaryBadges.map((badge) => (
                  <span key={badge.label} className="rounded-full bg-brand/25 px-3 py-1 text-xs font-semibold text-slate-800">
                    {badge.label}: {badge.value}
                  </span>
                ))}
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">1. Offer Diagnosis</h2>
                <p><strong>Product Type:</strong> {result.diagnosis.productType}</p>
                <p><strong>Best Offer Type:</strong> {result.diagnosis.bestOfferType}</p>
                <p><strong>Support Offer:</strong> {result.diagnosis.supportOffer}</p>
                <p><strong>Avoid Offer:</strong> {result.diagnosis.avoidOffer}</p>
                <p className="mt-2 text-slate-700">{result.diagnosis.why}</p>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">2. Recommended Offer Stack</h2>
                <p className="font-semibold">{result.recommendedOfferStack.offerName}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {result.recommendedOfferStack.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="mt-2 text-slate-700">{result.recommendedOfferStack.mainOfferLine}</p>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">3. Do Not Use This Offer</h2>
                <p className="font-semibold">{result.doNotUse.offer}</p>
                <p className="mt-1 text-slate-700">{result.doNotUse.reason}</p>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">4. Product Page Framing</h2>
                <ul className="space-y-1 text-sm">
                  <li><strong>Headline:</strong> {result.productPageFraming.headline}</li>
                  <li><strong>Offer Box:</strong> {result.productPageFraming.offerBox}</li>
                  <li><strong>CTA Support:</strong> {result.productPageFraming.ctaSupportLine}</li>
                  <li><strong>Guarantee Badge:</strong> {result.productPageFraming.guaranteeBadge}</li>
                  <li><strong>Bonus Framing:</strong> {result.productPageFraming.bonusFraming}</li>
                </ul>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">5. Ad Framing</h2>
                <ul className="space-y-1 text-sm">
                  <li><strong>Hook:</strong> {result.adFraming.hook}</li>
                  <li><strong>Problem:</strong> {result.adFraming.problemLine}</li>
                  <li><strong>Product:</strong> {result.adFraming.productLine}</li>
                  <li><strong>Offer:</strong> {result.adFraming.offerLine}</li>
                  <li><strong>CTA:</strong> {result.adFraming.cta}</li>
                </ul>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">6. Value Enhancers</h2>
                <ul className="space-y-2 text-sm">
                  {result.valueEnhancers.map((item) => (
                    <li key={item.enhancer}>
                      <p className="font-semibold">{item.enhancer}</p>
                      <p className="text-slate-700">{item.why}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <h2 className="mb-2 text-lg font-bold">7. Execution Notes</h2>
                <p><strong>What to do:</strong> {result.executionNotes.whatToDo}</p>
                <p className="mt-2 font-semibold">What to track:</p>
                <ul className="list-disc pl-5">
                  {result.executionNotes.whatToTrack.map((metric) => (
                    <li key={metric}>{metric}</li>
                  ))}
                </ul>
                <p className="mt-2"><strong>Decision Rule:</strong> {result.executionNotes.decisionRule}</p>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
