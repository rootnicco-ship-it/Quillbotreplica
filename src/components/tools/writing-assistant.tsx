"use client";

import { useState } from "react";
import { ArrowLeftRight, Lock, RefreshCw, Sparkles, Trash2, Wand2 } from "lucide-react";
import { ASSIST_ACTIONS, TONES, type AssistAction, type Tone } from "@/lib/config";
import type { AssistResult } from "@/lib/types";
import { useTool } from "@/hooks/use-tool";
import { usePlan } from "@/hooks/use-plan";
import { useHistoryItem } from "@/hooks/use-history-item";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Weaving } from "@/components/ui/spinner";
import { Panel, PanelBar } from "./panel";
import { TextStats } from "./text-stats";
import { ToolHeader } from "./tool-header";
import { DemoNotice, ErrorNotice, SavedNote } from "./notices";

const SAMPLE =
  "Social media is a big part of life for teenagers. It is used by them to talk to friends. Also it can cause problems. I think that schools should teach students how to use it in a safe way.";

export function WritingAssistant() {
  const { run, loading, error, setError, usage } = useTool("assist");
  const { isPremium, maxChars } = usePlan("assist");
  const [text, setText] = useState("");
  const [action, setAction] = useState<AssistAction>("improve");
  const [tone, setTone] = useState<Tone>("Friendly");
  const [result, setResult] = useState<AssistResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState<boolean | null>(null);

  useHistoryItem((item) => {
    if (item.tool !== "assist") return;
    setText(item.input);
    const [a, t] = (item.mode ?? "").split(":");
    if (a === "tone" && TONES.includes(t as Tone)) {
      setAction("tone");
      setTone(t as Tone);
    } else if (ASSIST_ACTIONS.some((x) => x.id === a)) setAction(a as AssistAction);
  });

  const selected = ASSIST_ACTIONS.find((a) => a.id === action)!;

  async function go(nextAttempt = 0) {
    if (!text.trim() || loading) return;
    const res = await run({ text, action, tone, attempt: nextAttempt });
    if (res) {
      setResult(res.result);
      setAttempt(nextAttempt);
      setSaved(res.saved);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ToolHeader
        icon={Sparkles}
        title="Writing Assistant"
        description="Improve paragraphs, rewrite essays, fix introductions and conclusions, change tone and more."
        usage={usage}
      />

      <div className="mt-8 space-y-4">
        <DemoNotice detail="The demo combines the paraphraser's rewrite rules for each action." />
        <ErrorNotice error={error} />

        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <Panel>
            <PanelBar className="border-b">
              <h2 className="font-sans text-base font-semibold tracking-normal">What should change?</h2>
            </PanelBar>
            <div role="radiogroup" aria-label="Action" className="grid gap-1 p-2 sm:grid-cols-2 lg:grid-cols-1">
              {ASSIST_ACTIONS.map((a) => {
                const locked = a.premium && !isPremium;
                const active = a.id === action;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      if (locked) {
                        setError({ error: `“${a.label}” is part of Premium.`, code: "premium" });
                        return;
                      }
                      setError(null);
                      setAction(a.id);
                    }}
                    className={`rounded-xl px-3 py-2.5 text-left transition-colors ${active ? "bg-cobalt-wash" : "hover:bg-paper"}`}
                  >
                    <span className={`flex items-center gap-1.5 text-sm font-medium ${active ? "text-cobalt" : "text-ink"}`}>
                      {locked && <Lock className="h-3.5 w-3.5 text-saffron" aria-label="Premium" />}
                      {a.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-soft">{a.description}</span>
                  </button>
                );
              })}
            </div>
            {action === "tone" && (
              <div className="border-t border-line p-4">
                <label htmlFor="tone" className="text-sm font-medium">Tone</label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as Tone)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:border-cobalt"
                >
                  {TONES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            )}
          </Panel>

          <div className="grid content-start gap-4">
            <Panel>
              <label htmlFor="assist-input" className="sr-only">Your writing</label>
              <textarea
                id="assist-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go();
                }}
                placeholder="Paste a paragraph, introduction, conclusion or a full essay."
                className="min-h-[220px] resize-y bg-transparent p-5 text-[16px] leading-relaxed outline-none placeholder:text-ink-faint"
              />
              {!text && (
                <div className="px-5 pb-4">
                  <Button variant="secondary" size="sm" onClick={() => setText(SAMPLE)}>
                    <Wand2 className="h-4 w-4" /> Try a sample paragraph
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
                  <Button size="sm" className="px-5" onClick={() => go(0)} disabled={!text.trim() || loading}>
                    {loading ? "Working…" : action === "tone" ? `Make it ${tone.toLowerCase()}` : selected.label}
                  </Button>
                </div>
              </PanelBar>
            </Panel>

            <Panel className="relative">
              <div aria-live="polite" className="min-h-[220px] p-5 text-[16px] leading-relaxed">
                {!result ? (
                  <p className="text-ink-faint">The improved version will appear here.</p>
                ) : result.alternatives?.length ? (
                  <ol className="space-y-3">
                    {result.alternatives.map((alt, i) => (
                      <li key={i} className="rounded-2xl border border-line p-4">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-xs font-semibold text-cobalt">Version {i + 1}</span>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" className="h-8" onClick={() => setText(alt)}>Use this</Button>
                            <CopyButton text={alt} className="h-8" />
                          </div>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap">{alt}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="whitespace-pre-wrap">{result.text}</p>
                )}
              </div>
              {loading && (
                <div className="absolute inset-0 grid place-items-center bg-surface/75">
                  <Weaving label="Improving your writing" />
                </div>
              )}
              <PanelBar className="border-t">
                <TextStats text={result?.text ?? ""} />
                <div className="ml-auto flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => go(attempt + 1)} disabled={!result || loading}>
                    <RefreshCw className="h-4 w-4" /> Try again
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!result || !!result.alternatives?.length}
                    onClick={() => {
                      if (result) {
                        setText(result.text);
                        setResult(null);
                      }
                    }}
                  >
                    <ArrowLeftRight className="h-4 w-4" /> Replace my text
                  </Button>
                  <CopyButton text={result?.alternatives?.length ? result.alternatives.join("\n\n") : result?.text ?? ""} />
                </div>
              </PanelBar>
            </Panel>
            <SavedNote saved={saved} />
          </div>
        </div>
      </div>
    </div>
  );
}
