"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown, CreditCard, ExternalLink, History, Search, Sparkles, Trash2 } from "lucide-react";
import { PARAPHRASE_MODES, PLAN_LIMITS, TOOL_LABELS, TOOL_PATHS, languageLabel, type ToolId } from "@/lib/config";
import type { HistoryItem } from "@/lib/types";
import { useSession } from "@/components/session-provider";
import { Button, LinkButton } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Spinner, Weaving } from "@/components/ui/spinner";
import { AuthUnavailable } from "@/components/auth/auth-card";

const FILTERS: { id: ToolId | "all"; label: string }[] = [
  { id: "all", label: "All" },
  ...(Object.keys(TOOL_LABELS) as ToolId[]).map((id) => ({ id, label: TOOL_LABELS[id] })),
];

function modeLabel(item: HistoryItem) {
  if (!item.mode) return null;
  if (item.tool === "paraphrase") return PARAPHRASE_MODES.find((m) => m.id === item.mode)?.label ?? item.mode;
  if (item.tool === "translate") {
    const [s, t] = item.mode.split("→");
    return `${languageLabel(s)} to ${languageLabel(t)}`;
  }
  if (item.mode.startsWith("tone:")) return `${item.mode.slice(5)} tone`;
  return item.mode[0].toUpperCase() + item.mode.slice(1);
}

export function Dashboard() {
  const { me, loading: sessionLoading, refresh } = useSession();
  const params = useSearchParams();
  const [filter, setFilter] = useState<ToolId | "all">("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const upgraded = params.get("upgraded") === "1";

  useEffect(() => {
    // Stripe redirects back here after checkout; the webhook may take a moment to update the plan.
    if (upgraded) {
      const t = setTimeout(refresh, 2500);
      return () => clearTimeout(t);
    }
  }, [upgraded, refresh]);

  const load = useCallback(
    async (pageToLoad: number) => {
      setLoading(true);
      setError(null);
      const qs = new URLSearchParams({ page: String(pageToLoad) });
      if (filter !== "all") qs.set("tool", filter);
      if (search) qs.set("q", search);
      try {
        const res = await fetch(`/api/history?${qs}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setItems((prev) => (pageToLoad === 0 ? data.items : [...prev, ...data.items]));
        setTotal(data.total);
        setPage(pageToLoad);
      } catch (e) {
        setError((e as Error).message || "Could not load your history.");
      } finally {
        setLoading(false);
      }
    },
    [filter, search],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch history when filters change
    if (me?.user) load(0);
  }, [me?.user, load]);

  async function remove(id: string) {
    const res = await fetch(`/api/history/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((list) => list.filter((i) => i.id !== id));
      setTotal((t) => t - 1);
    } else {
      setError("Could not delete that item. Try again.");
    }
  }

  async function clearAll() {
    if (!window.confirm("Delete your entire history? This can't be undone.")) return;
    const res = await fetch("/api/history", { method: "DELETE" });
    if (res.ok) {
      setItems([]);
      setTotal(0);
    } else setError("Could not clear your history. Try again.");
  }

  async function manageBilling() {
    setBillingBusy(true);
    setBillingError(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setBillingError(data.error ?? "Could not open billing.");
    } catch {
      setBillingError("Couldn't reach the server.");
    }
    setBillingBusy(false);
  }

  if (sessionLoading) {
    return <div className="grid min-h-[50vh] place-items-center"><Weaving label="Loading your dashboard" /></div>;
  }
  if (me && !me.authConfigured) {
    return <div className="mx-auto max-w-lg px-4 py-16"><AuthUnavailable /></div>;
  }
  if (!me?.user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-3xl font-bold">Sign in to see your dashboard</h1>
        <p className="mt-3 text-ink-soft">Your saved paraphrases, summaries and translations live here.</p>
        <LinkButton href="/login?next=/dashboard" className="mt-6">Sign in</LinkButton>
      </div>
    );
  }

  const premium = me.plan === "premium";
  const limits = PLAN_LIMITS[me.plan].daily;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {upgraded && (
        <p role="status" className="mb-6 rounded-2xl bg-moss-wash px-4 py-3 text-sm text-moss">
          Thanks for upgrading. {premium ? "Premium is active on your account." : "Your payment went through. Premium will be active within a few seconds."}
        </p>
      )}

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Your dashboard</h1>
          <p className="mt-1.5 text-ink-soft">{me.user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton href="/paraphraser" variant="secondary">New paraphrase</LinkButton>
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="ghost">Sign out</Button>
          </form>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_2fr]">
        <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink-soft">Your plan</h2>
          <p className="mt-2 flex items-center gap-2 font-display text-3xl font-bold">
            {premium && <Sparkles className="h-6 w-6 text-saffron" />} {premium ? "Premium" : "Free"}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {premium ? "All modes and tools unlocked." : "Upgrade to unlock all modes, detailed summaries and every writing-assistant action."}
          </p>
          <div className="mt-5">
            {premium ? (
              <Button variant="secondary" onClick={manageBilling} disabled={billingBusy}>
                {billingBusy ? <Spinner /> : <CreditCard className="h-4 w-4" />} Manage subscription
              </Button>
            ) : (
              <LinkButton href="/pricing">
                <Sparkles className="h-4 w-4" /> Upgrade to Premium
              </LinkButton>
            )}
            {billingError && <p className="mt-2 text-sm text-ember">{billingError}</p>}
          </div>
        </section>
        <section className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink-soft">Daily allowance</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(Object.keys(limits) as ToolId[]).map((tool) => (
              <div key={tool} className="rounded-xl bg-paper p-3">
                <dt className="text-xs text-ink-faint">{TOOL_LABELS[tool]}</dt>
                <dd className="mt-0.5 font-semibold tabular-nums">{limits[tool]} a day</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-ink-faint">Allowances reset every day at midnight UTC.</p>
        </section>
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-3">
          <History className="h-5 w-5 text-cobalt" />
          <h2 className="text-2xl font-bold">Writing history</h2>
          <span className="text-sm text-ink-faint">{total} saved</span>
          <Button variant="danger" size="sm" className="ml-auto" onClick={clearAll} disabled={!total}>
            <Trash2 className="h-4 w-4" /> Clear history
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`h-9 shrink-0 rounded-full px-3.5 text-sm font-medium transition-colors ${filter === f.id ? "bg-ink text-white" : "bg-surface text-ink-soft hover:text-ink"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <form
            className="relative lg:ml-auto lg:w-72"
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(query.trim());
            }}
          >
            <label htmlFor="history-search" className="sr-only">Search history</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              id="history-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (!e.target.value) setSearch("");
              }}
              placeholder="Search your text"
              className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm outline-none focus:border-cobalt"
            />
          </form>
        </div>

        {error && <p role="alert" className="mt-4 rounded-2xl bg-ember-wash px-4 py-3 text-sm text-ember">{error}</p>}

        <ul className="mt-5 space-y-3">
          {items.map((item) => {
            const expanded = open === item.id;
            return (
              <li key={item.id} className="rounded-[var(--radius-panel)] border border-line bg-surface">
                <button
                  type="button"
                  className="flex w-full items-start gap-4 p-5 text-left"
                  onClick={() => setOpen(expanded ? null : item.id)}
                  aria-expanded={expanded}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-cobalt-wash px-2.5 py-0.5 font-medium text-cobalt">{TOOL_LABELS[item.tool]}</span>
                      {modeLabel(item) && <span className="rounded-full bg-paper px-2.5 py-0.5 text-ink-soft">{modeLabel(item)}</span>}
                      <time dateTime={item.created_at} className="text-ink-faint">
                        {new Date(item.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                      </time>
                    </div>
                    <p className={`mt-2 text-[15px] text-ink ${expanded ? "" : "line-clamp-2"}`}>{item.input}</p>
                  </div>
                  <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-ink-faint transition-transform ${expanded ? "rotate-180" : ""}`} />
                </button>
                {expanded && (
                  <div className="animate-rise border-t border-line p-5">
                    <h3 className="font-sans text-sm font-semibold tracking-normal text-ink-soft">Result</h3>
                    <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{item.output}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`${TOOL_PATHS[item.tool]}?history=${item.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-cobalt px-4 text-sm font-medium text-white hover:bg-cobalt-dark">
                        <ExternalLink className="h-4 w-4" /> Open in {TOOL_LABELS[item.tool]}
                      </Link>
                      <CopyButton text={item.output} label="Copy result" />
                      <Button variant="ghost" size="sm" onClick={() => remove(item.id)} className="text-ember hover:bg-ember-wash hover:text-ember">
                        <Trash2 className="h-4 w-4" /> Delete
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {loading && <div className="py-8 text-center"><Weaving label="Loading history" /></div>}
        {!loading && !error && items.length === 0 && (
          <div className="mt-5 rounded-[var(--radius-panel)] border border-dashed border-line-strong p-10 text-center">
            <p className="font-medium">{search || filter !== "all" ? "Nothing matches that filter." : "Nothing saved yet."}</p>
            <p className="mt-1 text-sm text-ink-soft">Everything you paraphrase, check, summarize or translate while signed in appears here.</p>
            <LinkButton href="/paraphraser" className="mt-5" size="sm">Open the Paraphraser</LinkButton>
          </div>
        )}
        {!loading && items.length < total && (
          <div className="mt-5 text-center">
            <Button variant="secondary" onClick={() => load(page + 1)}>Load more</Button>
          </div>
        )}
      </section>
    </div>
  );
}
