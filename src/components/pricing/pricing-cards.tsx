"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { PLAN_LIMITS, PRICING } from "@/lib/config";
import { useSession } from "@/components/session-provider";
import { Button, buttonClass } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const FREE_FEATURES = [
  `${PLAN_LIMITS.free.daily.paraphrase} paraphrases a day`,
  "4 writing modes: Standard, Fluency, Natural, Simple",
  "Spelling, grammar and punctuation checks",
  "Short and medium summaries",
  `Translation in 20 languages`,
  `${PLAN_LIMITS.free.daily.assist} writing-assistant requests a day`,
  "Saved history with a free account",
];

const PREMIUM_FEATURES = [
  `${PLAN_LIMITS.premium.daily.paraphrase} paraphrases a day`,
  "All 10 modes, including Academic, Formal and Creative",
  "Advanced style, clarity and sentence-structure suggestions",
  "Detailed summaries",
  `Up to ${PLAN_LIMITS.premium.maxChars.summarize.toLocaleString()} characters per summary`,
  "Every writing-assistant action: essays, intros, tone and more",
  "Priority access during busy times",
];

export function PricingCards() {
  const { me } = useSession();
  const [interval, setBillingInterval] = useState<"monthly" | "yearly">("yearly");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const isPremium = me?.plan === "premium";

  async function upgrade() {
    setMessage(null);
    if (!me?.paymentsConfigured) {
      setMessage("Payments aren't connected on this site yet, so Premium can't be purchased right now.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ interval }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return;
      }
      setMessage(data?.error ?? "Could not start checkout. Try again.");
    } catch {
      setMessage("Couldn't reach the server. Check your connection and try again.");
    }
    setLoading(false);
  }

  const price = interval === "yearly" ? PRICING.yearly.perMonth : PRICING.monthly.price;

  return (
    <div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Billing period" className="inline-flex rounded-full border border-line bg-surface p-1">
          {(["monthly", "yearly"] as const).map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={interval === i}
              onClick={() => setBillingInterval(i)}
              className={`h-9 rounded-full px-5 text-sm font-medium transition-colors ${interval === i ? "bg-ink text-white" : "text-ink-soft hover:text-ink"}`}
            >
              {i === "monthly" ? "Monthly" : "Yearly, save 33%"}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-8 grid max-w-4xl gap-5 md:grid-cols-2">
        <div className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-surface p-7">
          <h3 className="text-xl font-bold">Free</h3>
          <p className="mt-1 text-sm text-ink-soft">For trying things out and everyday checks.</p>
          <p className="mt-6 flex items-baseline gap-1">
            <span className="font-display text-5xl font-bold">$0</span>
            <span className="text-ink-soft">forever</span>
          </p>
          <ul className="mt-6 flex-1 space-y-3 text-sm">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-moss" /> {f}
              </li>
            ))}
          </ul>
          {me?.user ? (
            <span className={buttonClass("secondary", "md", "mt-8 pointer-events-none")}>{isPremium ? "Included" : "Your current plan"}</span>
          ) : (
            <Link href={me?.authConfigured === false ? "/paraphraser" : "/signup"} className={buttonClass("secondary", "md", "mt-8")}>
              {me?.authConfigured === false ? "Start writing" : "Create a free account"}
            </Link>
          )}
        </div>

        <div className="relative flex flex-col rounded-[var(--radius-panel)] border-2 border-cobalt bg-surface p-7 shadow-lift">
          <span className="absolute -top-3.5 left-7 inline-flex items-center gap-1 rounded-full bg-saffron px-3 py-1 text-xs font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5" /> Most popular
          </span>
          <h3 className="text-xl font-bold">Premium</h3>
          <p className="mt-1 text-sm text-ink-soft">For essays, research and serious writing.</p>
          <p className="mt-6 flex items-baseline gap-1">
            <span className="font-display text-5xl font-bold">${price.toFixed(2)}</span>
            <span className="text-ink-soft">per month</span>
          </p>
          <p className="mt-1 h-5 text-xs text-ink-faint">
            {interval === "yearly" ? `Billed $${PRICING.yearly.price} once a year` : "Billed monthly, cancel any time"}
          </p>
          <ul className="mt-5 flex-1 space-y-3 text-sm">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" /> {f}
              </li>
            ))}
          </ul>
          {isPremium ? (
            <Link href="/dashboard" className={buttonClass("secondary", "md", "mt-8")}>
              You&apos;re on Premium. Manage plan
            </Link>
          ) : me?.user ? (
            <Button className="mt-8" onClick={upgrade} disabled={loading}>
              {loading && <Spinner />} Upgrade to Premium
            </Button>
          ) : (
            <Link href="/signup?next=/pricing" className={buttonClass("primary", "md", "mt-8")}>
              Sign up to upgrade
            </Link>
          )}
          {message && <p role="alert" className="mt-3 text-sm text-ember">{message}</p>}
        </div>
      </div>
    </div>
  );
}
