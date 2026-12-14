// Demo-mode summarizer: extractive summarization (it picks the most informative
// sentences from your text rather than writing new ones).

import type { SummaryLength } from "@/lib/config";
import type { SummaryResult } from "@/lib/types";
import { splitSentences } from "@/lib/text";

const STOPWORDS = new Set(
  `a about above after again against all am an and any are as at be because been before being below between both but by
  can could did do does doing down during each few for from further had has have having he her here hers herself him himself
  his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours
  ourselves out over own same she should so some such than that the their theirs them themselves then there these they this
  those through to too under until up very was we were what when where which while who whom why will with would you your
  yours yourself yourselves also may might must one two many much however therefore thus although though yet still even
  like well get got make made use used using can't don't it's i'm we're they're`.split(/\s+/),
);

const ARGUMENT_SIGNALS =
  /\b(therefore|thus|consequently|in conclusion|overall|this shows|this suggests|we argue|i argue|argues?|should|must|need to|the key|ultimately|clearly|in short|the main)\b/i;

function words(sentence: string) {
  return (sentence.toLowerCase().match(/[a-z][a-z'-]+/g) ?? []).filter((w) => !STOPWORDS.has(w) && w.length > 2);
}

export function demoSummarize(text: string, length: SummaryLength): SummaryResult {
  const sentences = splitSentences(text);
  if (sentences.length <= 2) {
    return {
      summary: sentences.join(" "),
      bullets: sentences,
      keyIdeas: topKeywords(text, 4),
      mainArgument: sentences[0] ?? "",
    };
  }

  const freq = new Map<string, number>();
  for (const s of sentences) for (const w of words(s)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const max = Math.max(...freq.values());

  const scored = sentences.map((sentence, index) => {
    const ws = words(sentence);
    const base = ws.reduce((sum, w) => sum + (freq.get(w) ?? 0) / max, 0) / Math.max(4, ws.length ** 0.8);
    const position = index === 0 ? 0.35 : index === sentences.length - 1 ? 0.2 : index < 3 ? 0.1 : 0;
    const signal = ARGUMENT_SIGNALS.test(sentence) ? 0.15 : 0;
    return { sentence, index, score: base + position + signal };
  });

  const ratio = length === "short" ? 0.2 : length === "medium" ? 0.35 : 0.55;
  const minimum = length === "short" ? 2 : length === "medium" ? 3 : 4;
  const count = Math.min(sentences.length, Math.max(minimum, Math.round(sentences.length * ratio)));

  const chosen = [...scored].sort((a, b) => b.score - a.score).slice(0, count).sort((a, b) => a.index - b.index);
  const argument =
    scored.filter((s) => ARGUMENT_SIGNALS.test(s.sentence)).sort((a, b) => b.score - a.score)[0] ??
    [...scored].sort((a, b) => b.score - a.score)[0];

  return {
    summary: chosen.map((c) => c.sentence).join(" "),
    bullets: chosen.map((c) => shorten(c.sentence)),
    keyIdeas: topKeywords(text, length === "short" ? 4 : 6),
    mainArgument: argument.sentence,
  };
}

function shorten(sentence: string) {
  const cleaned = sentence.replace(/^(however|moreover|furthermore|additionally|in addition|also|therefore|thus|so|and|but),?\s+/i, "");
  return cleaned[0].toUpperCase() + cleaned.slice(1);
}

/** Most frequent meaningful terms, returned as short labels. */
function topKeywords(text: string, n: number) {
  const freq = new Map<string, number>();
  const tokens = text.toLowerCase().match(/[a-z][a-z'-]+/g) ?? [];
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i];
    if (STOPWORDS.has(w) || w.length < 4) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
    const next = tokens[i + 1];
    if (next && !STOPWORDS.has(next) && next.length > 3) {
      const pair = `${w} ${next}`;
      freq.set(pair, (freq.get(pair) ?? 0) + 1.5);
    }
  }
  const picked: string[] = [];
  for (const [term] of [...freq.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1])) {
    if (picked.some((p) => p.includes(term) || term.includes(p))) continue;
    picked.push(term);
    if (picked.length === n) break;
  }
  return picked.map((t) => t[0].toUpperCase() + t.slice(1));
}
