"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PenLine, SpellCheck2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveDraft } from "@/hooks/use-history-item";
import { countWords } from "@/lib/text";

const QUICK_MODES = [
  { id: "standard", label: "Standard" },
  { id: "fluency", label: "Fluency" },
  { id: "natural", label: "Natural" },
  { id: "simple", label: "Simple" },
] as const;

/** The homepage editor: start typing, pick a tool, and carry the text straight into it. */
export function HeroEditor() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [mode, setMode] = useState<string>("standard");

  function open(path: string) {
    if (text.trim()) saveDraft(text);
    router.push(path);
  }

  return (
    <div className="relative rounded-[28px] border border-line bg-surface p-2 shadow-lift">
      <div className="flex flex-wrap items-center gap-1.5 px-3 pb-1 pt-2" role="radiogroup" aria-label="Paraphrasing mode">
        {QUICK_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`h-8 rounded-full px-3 text-sm font-medium transition-colors ${
              mode === m.id ? "bg-ink text-white" : "text-ink-soft hover:bg-paper hover:text-ink"
            }`}
          >
            {m.label}
          </button>
        ))}
        <span className="ml-auto hidden text-xs text-ink-faint sm:inline">+6 more modes inside</span>
      </div>
      <label htmlFor="hero-editor" className="sr-only">Start writing</label>
      <textarea
        id="hero-editor"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) open(`/paraphraser?mode=${mode}`);
        }}
        placeholder="Start writing here, or paste a paragraph you want to improve…"
        className="block h-52 w-full resize-none rounded-[20px] bg-paper/70 p-4 text-[16px] leading-relaxed outline-none placeholder:text-ink-faint focus:bg-paper sm:h-60"
      />
      <div className="flex flex-col gap-3 px-2 pb-2 pt-3 sm:flex-row sm:items-center">
        <span className="text-xs tabular-nums text-ink-faint">{countWords(text)} words</span>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button variant="ghost" size="sm" onClick={() => open("/grammar-checker")} title="Check grammar">
            <SpellCheck2 className="h-4 w-4" /> Check grammar
          </Button>
          <Button variant="ghost" size="sm" onClick={() => open("/summarizer")} title="Summarize">
            <FileText className="h-4 w-4" /> Summarize
          </Button>
          <Button size="md" onClick={() => open(`/paraphraser?mode=${mode}`)}>
            <PenLine className="h-4 w-4" /> Start Writing
          </Button>
        </div>
      </div>
    </div>
  );
}
