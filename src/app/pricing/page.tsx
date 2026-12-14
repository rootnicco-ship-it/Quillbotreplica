import type { Metadata } from "next";
import { Suspense } from "react";
import { Check, Minus } from "lucide-react";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { CheckoutNotice } from "@/components/pricing/checkout-notice";
import { Faq } from "@/components/home/faq";
import { PLAN_LIMITS } from "@/lib/config";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Wordloom is free to start. Premium unlocks every writing mode, detailed summaries and higher limits.",
};

const f = PLAN_LIMITS.free;
const p = PLAN_LIMITS.premium;

const ROWS: { label: string; free: string | boolean; premium: string | boolean }[] = [
  { label: "Paraphrases per day", free: String(f.daily.paraphrase), premium: String(p.daily.paraphrase) },
  { label: "Characters per paraphrase", free: f.maxChars.paraphrase.toLocaleString(), premium: p.maxChars.paraphrase.toLocaleString() },
  { label: "Standard, Fluency, Natural and Simple modes", free: true, premium: true },
  { label: "Formal, Academic, Professional, Creative, Concise and Expand modes", free: false, premium: true },
  { label: "Grammar checks per day", free: String(f.daily.grammar), premium: String(p.daily.grammar) },
  { label: "Spelling, grammar and punctuation", free: true, premium: true },
  { label: "Style, clarity and sentence-structure suggestions", free: false, premium: true },
  { label: "Summaries per day", free: String(f.daily.summarize), premium: String(p.daily.summarize) },
  { label: "Short and medium summaries", free: true, premium: true },
  { label: "Detailed summaries", free: false, premium: true },
  { label: "Characters per summary", free: f.maxChars.summarize.toLocaleString(), premium: p.maxChars.summarize.toLocaleString() },
  { label: "Translations per day", free: String(f.daily.translate), premium: String(p.daily.translate) },
  { label: "Writing assistant: improve, natural, shorten, expand", free: true, premium: true },
  { label: "Writing assistant: essays, intros, conclusions, transitions, tone, alternatives", free: false, premium: true },
  { label: "Saved history", free: "With an account", premium: true },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="mx-auto h-5 w-5 text-moss" aria-label="Included" />;
  if (value === false) return <Minus className="mx-auto h-5 w-5 text-ink-faint" aria-label="Not included" />;
  return <span className="tabular-nums">{value}</span>;
}

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Pick the plan that fits your writing</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">
          Every tool works on the free plan. Premium is for heavier workloads and the advanced modes.
        </p>
      </div>
      <Suspense>
        <CheckoutNotice />
      </Suspense>
      <div className="mt-10">
        <PricingCards />
      </div>

      <section className="mx-auto mt-20 max-w-4xl">
        <h2 className="text-2xl font-bold">Compare plans</h2>
        <div className="mt-6 overflow-x-auto rounded-[var(--radius-panel)] border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="p-4 font-semibold">Feature</th>
                <th scope="col" className="w-32 p-4 text-center font-semibold">Free</th>
                <th scope="col" className="w-32 p-4 text-center font-semibold text-cobalt">Premium</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th scope="row" className="p-4 font-normal text-ink-soft">{row.label}</th>
                  <td className="p-4 text-center"><Cell value={row.free} /></td>
                  <td className="p-4 text-center"><Cell value={row.premium} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-ink-faint">Payments are processed securely by Stripe. Cancel any time from your dashboard.</p>
      </section>

      <section className="mx-auto mt-20 max-w-4xl">
        <h2 className="text-2xl font-bold">Questions about plans</h2>
        <div className="mt-6">
          <Faq />
        </div>
      </section>
    </div>
  );
}
