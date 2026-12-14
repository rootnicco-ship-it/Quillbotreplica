"use client";

import { useEffect, useState } from "react";
import { FileText, Lock, Trash2, Wand2 } from "lucide-react";
import { SUMMARY_LENGTHS, type SummaryLength } from "@/lib/config";
import type { SummaryResult } from "@/lib/types";
import { countWords } from "@/lib/text";
import { useTool } from "@/hooks/use-tool";
import { usePlan } from "@/hooks/use-plan";
import { takeDraft, useHistoryItem } from "@/hooks/use-history-item";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Weaving } from "@/components/ui/spinner";
import { Panel, PanelBar } from "./panel";
import { TextStats } from "./text-stats";
import { ToolHeader } from "./tool-header";
import { DemoNotice, ErrorNotice, SavedNote } from "./notices";

type View = "paragraph" | "bullets" | "ideas" | "argument";
const VIEWS: { id: View; label: string }[] = [
  { id: "paragraph", label: "Summary" },
  { id: "bullets", label: "Bullet points" },
  { id: "ideas", label: "Key ideas" },
  { id: "argument", label: "Main argument" },
];

const SAMPLE = `Cities around the world are experimenting with car-free zones in their historic centers. Supporters argue that removing private cars reduces air pollution, lowers noise, and makes streets safer for pedestrians and cyclists. In Pontevedra, Spain, traffic deaths in the center fell to zero after most cars were banned, and the local population grew as families moved back. Shop owners were initially worried about losing customers, but many reported steady or higher sales because people lingered longer on foot. Critics point out that car-free zones can push traffic onto surrounding roads and make access harder for people with disabilities and for deliveries. Successful schemes therefore combine restrictions with good public transport, delivery windows, and exemptions for residents who need a car. Overall, the evidence suggests that well-planned car-free areas improve quality of life, but they only work when cities invest in alternatives at the same time.`;

export function Summarizer() {
  const { run, loading, error, setError, usage } = useTool("summarize");
  const { isPremium, maxChars } = usePlan("summarize");
  const [text, setText] = useState("");
  const [length, setLength] = useState<SummaryLength>("medium");
  const [view, setView] = useState<View>("paragraph");
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    const draft = takeDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time handoff from the homepage editor
    if (draft) setText(draft);
  }, []);

  useHistoryItem((item) => {
    if (item.tool !== "summarize") return;
    setText(item.input);
    if (SUMMARY_LENGTHS.some((l) => l.id === item.mode)) setLength(item.mode as SummaryLength);
  });

  async function summarize() {
    if (!text.trim() || loading) return;
    const res = await run({ text, length });
    if (res) {
      setResult(res.result);
      setSaved(res.saved);
    }
  }

  const viewText = !result
    ? ""
    : view === "paragraph"
      ? result.summary
      : view === "bullets"
        ? result.bullets.map((b) => `• ${b}`).join("\n")
        : view === "ideas"
          ? result.keyIdeas.map((b) => `• ${b}`).join("\n")
          : result.mainArgument;

  const original = countWords(text);
  const reduced = result && original ? Math.max(0, Math.round((1 - countWords(result.summary) / original) * 100)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ToolHeader
        icon={FileText}
        title="AI Summarizer"
        description="Turn long passages into a summary, bullet points, key ideas and the main argument."
        usage={usage}
      />

      <div className="mt-8 space-y-4">
        <DemoNotice detail="The demo picks the most informative sentences from your text instead of writing new ones." />

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-ink">Summary length</span>
          <div role="radiogroup" aria-label="Summary length" className="inline-flex rounded-full border border-line bg-surface p-1">
            {SUMMARY_LENGTHS.map((l) => {
              const locked = l.premium && !isPremium;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={length === l.id}
                  onClick={() => {
                    if (locked) {
                      setError({ error: `${l.label} summaries are part of Premium.`, code: "premium" });
                      return;
                    }
                    setError(null);
                    setLength(l.id);
                  }}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
                    length === l.id ? "bg-cobalt text-white" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  {locked && <Lock className="h-3.5 w-3.5 text-saffron" aria-label="Premium" />}
                  {l.label}
                </button>
              );
            })}
          </div>
        </div>

        <ErrorNotice error={error} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <label htmlFor="summary-input" className="sr-only">Text to summarize</label>
            <textarea
              id="summary-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste an article, essay, report or chapter to summarize."
              className="min-h-[360px] flex-1 resize-none bg-transparent p-5 text-[16px] leading-relaxed outline-none placeholder:text-ink-faint lg:min-h-[460px]"
            />
            {!text && (
              <div className="px-5 pb-4">
                <Button variant="secondary" size="sm" onClick={() => setText(SAMPLE)}>
                  <Wand2 className="h-4 w-4" /> Try a sample article
                </Button>
              </div>
            )}
            <PanelBar className="border-t">
              <TextStats text={text} max={maxChars} />
              <div className="ml-auto flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setText("");
                    setResult(null);
                    setSaved(null);
                    setError(null);
                  }}
                  disabled={!text && !result}
                >
                  <Trash2 className="h-4 w-4" /> Clear
                </Button>
                <Button size="sm" className="px-5" onClick={summarize} disabled={!text.trim() || loading}>
                  {loading ? "Summarizing…" : "Summarize"}
                </Button>
              </div>
            </PanelBar>
          </Panel>

          <Panel className="relative">
            <div role="tablist" aria-label="Summary views" className="flex gap-1 overflow-x-auto border-b border-line px-3 pt-3">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  role="tab"
                  type="button"
                  aria-selected={view === v.id}
                  onClick={() => setView(v.id)}
                  className={`shrink-0 rounded-t-xl border-b-2 px-3 pb-2.5 pt-1.5 text-sm font-medium transition-colors ${
                    view === v.id ? "border-cobalt text-cobalt" : "border-transparent text-ink-soft hover:text-ink"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" aria-live="polite" className="min-h-[300px] flex-1 p-5 text-[16px] leading-relaxed lg:min-h-[400px]">
              {!result ? (
                <p className="text-ink-faint">Your summary will appear here.</p>
              ) : view === "paragraph" ? (
                <p className="whitespace-pre-wrap">{result.summary}</p>
              ) : view === "argument" ? (
                <blockquote className="border-l-4 border-saffron pl-4 text-lg font-medium">{result.mainArgument}</blockquote>
              ) : (
                <ul className="space-y-2.5">
                  {(view === "bullets" ? result.bullets : result.keyIdeas).map((b, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-surface/75">
                <Weaving label="Summarizing" />
              </div>
            )}
            <PanelBar className="border-t">
              {result ? (
                <p className="text-xs text-ink-faint">
                  {countWords(result.summary)} words in the summary, {reduced}% shorter than the original
                </p>
              ) : (
                <span />
              )}
              <CopyButton text={viewText} className="ml-auto" />
            </PanelBar>
          </Panel>
        </div>
        <SavedNote saved={saved} />
      </div>
    </div>
  );
}
