"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpenCheck, Check, CheckCheck, Pencil, SpellCheck2, Trash2, Wand2, X } from "lucide-react";
import type { GrammarIssue, IssueType } from "@/lib/types";
import { applyIssues } from "@/lib/demo/grammar";
import { analyzeReadability } from "@/lib/text";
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

const SAMPLE =
  "i beleive that reading every day is a very good habit .Many people dont have time, but they was surprised how much a hour of reading can help.It is more easier then you think";

const TYPE_STYLE: Record<IssueType, { label: string; mark: string; chip: string }> = {
  spelling: { label: "Spelling", mark: "decoration-ember bg-ember-wash/60", chip: "bg-ember-wash text-ember" },
  grammar: { label: "Grammar", mark: "decoration-cobalt bg-cobalt-wash/70", chip: "bg-cobalt-wash text-cobalt" },
  punctuation: { label: "Punctuation", mark: "decoration-saffron bg-saffron-wash/70", chip: "bg-saffron-wash text-[#8a5a00]" },
  style: { label: "Style", mark: "decoration-moss bg-moss-wash/70", chip: "bg-moss-wash text-moss" },
  clarity: { label: "Clarity", mark: "decoration-ink-faint bg-paper", chip: "bg-paper text-ink-soft" },
};

const isNote = (i: GrammarIssue) => i.start === i.end && !i.original;

export function GrammarChecker() {
  const { run, loading, error, setError, usage } = useTool("grammar");
  const { isPremium, maxChars } = usePlan("grammar");
  const [text, setText] = useState("");
  const [issues, setIssues] = useState<GrammarIssue[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [checked, setChecked] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean | null>(null);

  useEffect(() => {
    const draft = takeDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time handoff from the homepage editor
    if (draft) setText(draft);
  }, []);

  useHistoryItem((item) => {
    if (item.tool !== "grammar") return;
    setText(item.input);
    setReviewing(false);
  });

  const fixable = issues.filter((i) => !isNote(i));
  const readability = useMemo(() => analyzeReadability(text), [text]);

  async function check() {
    if (!text.trim() || loading) return;
    const res = await run({ text });
    if (res) {
      setIssues(res.result.issues);
      setReviewing(true);
      setChecked(true);
      setSaved(res.saved);
    }
  }

  function accept(issue: GrammarIssue) {
    const delta = issue.replacement.length - (issue.end - issue.start);
    setText((t) => t.slice(0, issue.start) + issue.replacement + t.slice(issue.end));
    setIssues((list) =>
      list
        .filter((i) => i.id !== issue.id && (isNote(i) || i.end <= issue.start || i.start >= issue.end))
        .map((i) => (i.start >= issue.end ? { ...i, start: i.start + delta, end: i.end + delta } : i)),
    );
  }

  function dismiss(issue: GrammarIssue) {
    setIssues((list) => list.filter((i) => i.id !== issue.id));
  }

  function acceptAll() {
    setText((t) => applyIssues(t, fixable));
    setIssues((list) => list.filter(isNote));
  }

  function renderHighlighted() {
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    for (const issue of fixable) {
      if (issue.start < cursor) continue;
      parts.push(text.slice(cursor, issue.start));
      const style = TYPE_STYLE[issue.type];
      parts.push(
        <button
          key={issue.id}
          type="button"
          onClick={() => {
            setFocused(issue.id);
            document.getElementById(`issue-${issue.id}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }}
          className={`rounded-sm underline decoration-2 underline-offset-4 ${style.mark} ${focused === issue.id ? "ring-2 ring-cobalt/40" : ""}`}
          title={issue.message}
        >
          {issue.original.trim() ? issue.original : "␣"}
        </button>,
      );
      cursor = issue.end;
    }
    parts.push(text.slice(cursor));
    return parts;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ToolHeader
        icon={SpellCheck2}
        title="Grammar Checker"
        description="Find spelling, grammar and punctuation mistakes, then fix them one at a time or all at once."
        usage={usage}
      />

      <div className="mt-8 space-y-4">
        <DemoNotice detail="The demo checks around 200 common mistakes with rules." />
        <ErrorNotice error={error} />

        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <Panel className="relative">
            {reviewing ? (
              <div className="min-h-[360px] flex-1 whitespace-pre-wrap p-5 text-[16px] leading-[1.9] lg:min-h-[460px]">
                {renderHighlighted()}
              </div>
            ) : (
              <>
                <label htmlFor="grammar-input" className="sr-only">Text to check</label>
                <textarea
                  id="grammar-input"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setChecked(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) check();
                  }}
                  placeholder="Paste or type your text, then press Check writing."
                  className="min-h-[360px] flex-1 resize-none bg-transparent p-5 text-[16px] leading-[1.9] outline-none placeholder:text-ink-faint lg:min-h-[460px]"
                />
              </>
            )}
            {!text && (
              <div className="px-5 pb-4">
                <Button variant="secondary" size="sm" onClick={() => setText(SAMPLE)}>
                  <Wand2 className="h-4 w-4" /> Try text with mistakes
                </Button>
              </div>
            )}
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-surface/75">
                <Weaving label="Checking your writing" />
              </div>
            )}
            <PanelBar className="border-t">
              <TextStats text={text} max={maxChars} />
              <div className="ml-auto flex flex-wrap items-center gap-1">
                {reviewing ? (
                  <Button variant="ghost" size="sm" onClick={() => setReviewing(false)}>
                    <Pencil className="h-4 w-4" /> Edit text
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setText("");
                    setIssues([]);
                    setReviewing(false);
                    setChecked(false);
                    setSaved(null);
                    setError(null);
                  }}
                  disabled={!text}
                >
                  <Trash2 className="h-4 w-4" /> Clear
                </Button>
                <CopyButton text={text} label="Copy text" />
                <Button size="sm" className="px-5" onClick={check} disabled={!text.trim() || loading}>
                  {loading ? "Checking…" : checked ? "Check again" : "Check writing"}
                </Button>
              </div>
            </PanelBar>
          </Panel>

          <aside className="flex flex-col gap-4">
            <Panel>
              <PanelBar className="border-b">
                <h2 className="font-sans text-base font-semibold tracking-normal">
                  {checked ? `${fixable.length} suggestion${fixable.length === 1 ? "" : "s"}` : "Suggestions"}
                </h2>
                <Button size="sm" variant="secondary" className="ml-auto" onClick={acceptAll} disabled={!fixable.length}>
                  <CheckCheck className="h-4 w-4" /> Accept all
                </Button>
              </PanelBar>
              <div className="max-h-[420px] overflow-y-auto p-3">
                {!checked ? (
                  <p className="p-3 text-sm text-ink-soft">Press Check writing to see corrections here.</p>
                ) : issues.length === 0 ? (
                  <div className="flex items-center gap-2 p-3 text-sm text-moss">
                    <Check className="h-4 w-4" /> No issues found. Nice work.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {issues.map((issue) => {
                      const style = TYPE_STYLE[issue.type];
                      const note = isNote(issue);
                      return (
                        <li
                          key={issue.id}
                          id={`issue-${issue.id}`}
                          onMouseEnter={() => setFocused(issue.id)}
                          className={`rounded-2xl border p-3 transition-colors ${focused === issue.id ? "border-cobalt/50 bg-cobalt-wash/40" : "border-line"}`}
                        >
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.chip}`}>{style.label}</span>
                          {!note && (
                            <p className="mt-2 text-sm">
                              <span className="text-ink-faint line-through">{issue.original.trim() || "extra space"}</span>{" "}
                              <span className="font-semibold text-ink">{issue.replacement.trim() || "(remove)"}</span>
                            </p>
                          )}
                          <p className="mt-1 text-sm text-ink-soft">{issue.message}</p>
                          <div className="mt-2 flex gap-1">
                            {!note && (
                              <Button size="sm" variant="secondary" className="h-8" onClick={() => accept(issue)}>
                                <Check className="h-3.5 w-3.5" /> Accept
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" className="h-8" onClick={() => dismiss(issue)}>
                              <X className="h-3.5 w-3.5" /> Dismiss
                            </Button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {checked && !isPremium && (
                  <p className="mt-3 rounded-2xl bg-paper p-3 text-xs text-ink-soft">
                    <Link href="/pricing" className="font-medium text-cobalt underline underline-offset-2">Premium</Link> adds
                    style, wordiness and sentence-structure suggestions.
                  </p>
                )}
              </div>
            </Panel>

            <Panel>
              <PanelBar className="border-b">
                <BookOpenCheck className="h-4 w-4 text-cobalt" />
                <h2 className="font-sans text-base font-semibold tracking-normal">Readability</h2>
              </PanelBar>
              <div className="p-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold tabular-nums">{readability.words ? readability.fleschEase : "–"}</span>
                  <span className="text-sm text-ink-soft">{readability.words ? readability.label : "Add text to score it"}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper" aria-hidden="true">
                  <div className="h-full rounded-full bg-cobalt transition-all" style={{ width: `${readability.words ? readability.fleschEase : 0}%` }} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <Stat label="Grade level" value={readability.words ? String(readability.gradeLevel) : "–"} />
                  <Stat label="Sentences" value={String(readability.sentences)} />
                  <Stat label="Words per sentence" value={readability.words ? String(readability.avgSentenceLength) : "–"} />
                  <Stat label="Long sentences" value={String(readability.longSentences)} />
                </dl>
                <p className="mt-3 text-xs text-ink-faint">Flesch reading-ease score: higher is easier. Aim for 60 or above for general readers.</p>
              </div>
            </Panel>
            <SavedNote saved={saved} />
          </aside>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-paper px-3 py-2">
      <dt className="text-xs text-ink-faint">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
