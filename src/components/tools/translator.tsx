"use client";

import { useState } from "react";
import { ArrowLeftRight, ChevronDown, Info, Languages, Trash2 } from "lucide-react";
import { LANGUAGES, type LanguageCode } from "@/lib/config";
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

function LanguageSelect({ id, label, value, onChange }: { id: string; label: string; value: LanguageCode; onChange: (v: LanguageCode) => void }) {
  return (
    <div className="relative flex-1">
      <label htmlFor={id} className="sr-only">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-surface pl-4 pr-10 text-[15px] font-medium outline-none hover:border-line-strong focus-visible:border-cobalt"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
    </div>
  );
}

export function Translator() {
  const { run, loading, error, setError, usage } = useTool("translate");
  const { maxChars } = usePlan("translate");
  const [source, setSource] = useState<LanguageCode>("en");
  const [target, setTarget] = useState<LanguageCode>("es");
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [note, setNote] = useState<string | undefined>();
  const [saved, setSaved] = useState<boolean | null>(null);

  useHistoryItem((item) => {
    if (item.tool !== "translate") return;
    setText(item.input);
    setOutput(item.output);
    const [s, t] = (item.mode ?? "").split("→");
    if (LANGUAGES.some((l) => l.code === s)) setSource(s as LanguageCode);
    if (LANGUAGES.some((l) => l.code === t)) setTarget(t as LanguageCode);
  });

  async function translate() {
    if (!text.trim() || loading) return;
    if (source === target) {
      setError({ error: "Choose two different languages.", code: "validation" });
      return;
    }
    const res = await run({ text, source, target });
    if (res) {
      setOutput(res.result.text);
      setNote(res.result.note);
      setSaved(res.saved);
    }
  }

  function swap() {
    setSource(target);
    setTarget(source);
    if (output) {
      setText(output);
      setOutput(text);
    }
    setNote(undefined);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ToolHeader
        icon={Languages}
        title="Translator"
        description="Translate text between 20 languages while keeping your tone and formatting."
        usage={usage}
      />

      <div className="mt-8 space-y-4">
        <DemoNotice detail="The demo only swaps common words using a small glossary, so it is not a real translation." />

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSelect id="source-lang" label="Translate from" value={source} onChange={setSource} />
          <button
            type="button"
            onClick={swap}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition-transform hover:rotate-180 hover:text-cobalt"
            aria-label="Swap languages"
            title="Swap languages"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <LanguageSelect id="target-lang" label="Translate to" value={target} onChange={setTarget} />
        </div>

        <ErrorNotice error={error} />

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <label htmlFor="translate-input" className="sr-only">Text to translate</label>
            <textarea
              id="translate-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) translate();
              }}
              placeholder="Type or paste text to translate."
              className="min-h-[280px] flex-1 resize-none bg-transparent p-5 text-[16px] leading-relaxed outline-none placeholder:text-ink-faint lg:min-h-[360px]"
            />
            <PanelBar className="border-t">
              <TextStats text={text} max={maxChars} />
              <div className="ml-auto flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setText("");
                    setOutput("");
                    setNote(undefined);
                    setSaved(null);
                    setError(null);
                  }}
                  disabled={!text && !output}
                >
                  <Trash2 className="h-4 w-4" /> Clear
                </Button>
                <Button size="sm" className="px-5" onClick={translate} disabled={!text.trim() || loading}>
                  {loading ? "Translating…" : "Translate"}
                </Button>
              </div>
            </PanelBar>
          </Panel>

          <Panel className="relative">
            <div
              aria-live="polite"
              lang={target}
              dir={target === "ar" ? "rtl" : "ltr"}
              className="min-h-[280px] flex-1 whitespace-pre-wrap p-5 text-[16px] leading-relaxed lg:min-h-[360px]"
            >
              {output || <p className="text-ink-faint" dir="ltr">The translation will appear here.</p>}
            </div>
            {note && (
              <p className="mx-5 mb-3 flex gap-2 rounded-xl bg-saffron-wash px-3 py-2 text-xs text-[#6b4700]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {note}
              </p>
            )}
            {loading && (
              <div className="absolute inset-0 grid place-items-center bg-surface/75">
                <Weaving label="Translating" />
              </div>
            )}
            <PanelBar className="border-t">
              <TextStats text={output} />
              <CopyButton text={output} label="Copy translation" className="ml-auto" />
            </PanelBar>
          </Panel>
        </div>
        <SavedNote saved={saved} />
      </div>
    </div>
  );
}
