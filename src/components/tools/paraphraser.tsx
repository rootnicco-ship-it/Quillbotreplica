"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeftRight, ClipboardPaste, Lock, PenLine, RefreshCw, Trash2, Wand2 } from "lucide-react";
import { PARAPHRASE_MODES, type ParaphraseMode } from "@/lib/config";
import { diffWords } from "@/lib/text";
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
  "Learning a new language is a very good way to improve your memory. Many students think that it is hard to begin, but in order to make progress you only need to practice a little bit every day.";

export function Paraphraser() {
  const { run, loading, error, setError, usage } = useTool("paraphrase");
  const { isPremium, maxChars } = usePlan("paraphrase");
  const params = useSearchParams();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [lastInput, setLastInput] = useState("");
  const [mode, setMode] = useState<ParaphraseMode>(() => {
    const requested = PARAPHRASE_MODES.find((m) => m.id === params.get("mode") && !m.premium);
    return requested?.id ?? "standard";
  });
  const [attempt, setAttempt] = useState(0);
  const [showChanges, setShowChanges] = useState(true);
  const [saved, setSaved] = useState<boolean | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const draft = takeDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time handoff from the homepage editor
    if (draft) setInput(draft);
  }, []);

  useHistoryItem((item) => {
    if (item.tool !== "paraphrase") return;
    setInput(item.input);
    setOutput(item.output);
    setLastInput(item.input);
    if (PARAPHRASE_MODES.some((m) => m.id === item.mode)) setMode(item.mode as ParaphraseMode);
  });

  const selected = PARAPHRASE_MODES.find((m) => m.id === mode)!;
  const segments = useMemo(() => diffWords(lastInput, output), [lastInput, output]);
  const changedCount = segments.filter((s) => s.changed).length;

  async function paraphrase(nextAttempt = 0) {
    if (!input.trim() || loading) return;
    const res = await run({ text: input, mode, attempt: nextAttempt });
    if (res) {
      setOutput(res.result.text);
      setLastInput(input);
      setAttempt(nextAttempt);
      setSaved(res.saved);
    }
  }

  function chooseMode(id: ParaphraseMode, premium: boolean) {
    if (premium && !isPremium) {
      setError({ error: `The ${PARAPHRASE_MODES.find((m) => m.id === id)!.label} mode is part of Premium.`, code: "premium" });
      return;
    }
    setError(null);
    setMode(id);
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setInput(text);
    } catch {
      inputRef.current?.focus();
      setError({ error: "Your browser blocked clipboard access. Press Ctrl+V (or ⌘V) in the text box instead.", code: "validation" });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ToolHeader
        icon={PenLine}
        title="Paraphraser"
        description="Rewrite sentences and paragraphs in ten writing modes. Your meaning stays, the wording changes."
        usage={usage}
      />

      <div className="mt-8 space-y-4">
        <DemoNotice detail="The demo swaps words and applies rewrite rules for each mode." />

        <div role="radiogroup" aria-label="Writing mode" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {PARAPHRASE_MODES.map((m) => {
            const locked = m.premium && !isPremium;
            const active = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => chooseMode(m.id, m.premium)}
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
                  active
                    ? "border-cobalt bg-cobalt text-white"
                    : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink"
                }`}
              >
                {locked && <Lock className="h-3.5 w-3.5 text-saffron" aria-label="Premium" />}
                {m.label}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-ink-soft">
          <span className="font-medium text-ink">{selected.label}:</span> {selected.description}
        </p>

        <ErrorNotice error={error} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <label htmlFor="paraphrase-input" className="sr-only">Text to paraphrase</label>
            <textarea
              id="paraphrase-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) paraphrase();
              }}
              placeholder="Type or paste the text you want to rewrite, then press Paraphrase."
              className="min-h-[320px] flex-1 resize-none bg-transparent p-5 text-[16px] leading-relaxed outline-none placeholder:text-ink-faint lg:min-h-[420px]"
            />
            {!input && (
              <div className="flex flex-wrap gap-2 px-5 pb-4">
                <Button variant="secondary" size="sm" onClick={() => setInput(SAMPLE)}>
                  <Wand2 className="h-4 w-4" /> Try sample text
                </Button>
                <Button variant="secondary" size="sm" onClick={pasteFromClipboard}>
                  <ClipboardPaste className="h-4 w-4" /> Paste text
                </Button>
              </div>
            )}
            <PanelBar className="border-t">
              <TextStats text={input} max={maxChars} />
              <div className="ml-auto flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setInput("");
                    setOutput("");
                    setLastInput("");
                    setSaved(null);
                    setError(null);
                  }}
                  disabled={!input && !output}
                >
                  <Trash2 className="h-4 w-4" /> Clear
                </Button>
                <Button onClick={() => paraphrase(0)} disabled={!input.trim() || loading} size="sm" className="px-5">
                  {loading ? "Paraphrasing…" : "Paraphrase"}
                </Button>
              </div>
            </PanelBar>
          </Panel>

          <Panel className="relative">
            <div aria-live="polite" className="min-h-[320px] flex-1 whitespace-pre-wrap p-5 text-[16px] leading-relaxed lg:min-h-[420px]">
              {output ? (
                showChanges ? (
                  segments.map((s, i) =>
                    s.changed ? (
                      <span key={i} className="thread-mark">{s.text}</span>
                    ) : (
                      <span key={i}>{s.text}</span>
                    ),
                  )
                ) : (
                  output
                )
              ) : (
                <p className="text-ink-faint">Your rewritten text will appear here.</p>
              )}
            </div>
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-surface/75 backdrop-blur-[1px]">
                <Weaving label="Rewriting your text" />
              </div>
            )}
            <PanelBar className="border-t">
              <TextStats text={output} />
              {output && (
                <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <input type="checkbox" checked={showChanges} onChange={(e) => setShowChanges(e.target.checked)} className="accent-cobalt" />
                  Highlight {changedCount} changed {changedCount === 1 ? "word" : "words"}
                </label>
              )}
              <div className="ml-auto flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={() => paraphrase(attempt + 1)} disabled={!output || loading} title="Get a different version">
                  <RefreshCw className="h-4 w-4" /> Rephrase
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setInput(output);
                    setOutput("");
                    setLastInput("");
                  }}
                  disabled={!output}
                  title="Move the result into the input box"
                >
                  <ArrowLeftRight className="h-4 w-4" /> Use as input
                </Button>
                <CopyButton text={output} />
              </div>
            </PanelBar>
          </Panel>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-ink-faint">Tip: press Ctrl+Enter (⌘+Enter on Mac) to paraphrase.</p>
          <SavedNote saved={saved} />
        </div>
      </div>
    </div>
  );
}
