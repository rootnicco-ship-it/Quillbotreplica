// Text helpers shared by the browser and the server.

export function countWords(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function splitSentences(text: string): string[] {
  const matches = text.replace(/\s+/g, " ").trim().match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g);
  return (matches ?? []).map((s) => s.trim()).filter(Boolean);
}

export function countSyllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const stripped = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = stripped.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export interface Readability {
  words: number;
  sentences: number;
  avgSentenceLength: number;
  avgSyllables: number;
  fleschEase: number;
  gradeLevel: number;
  label: string;
  longSentences: number;
  readingTimeMin: number;
}

/** Flesch reading-ease and Flesch–Kincaid grade, computed locally. */
export function analyzeReadability(text: string): Readability {
  const words = text.match(/[A-Za-z0-9'’-]+/g) ?? [];
  const sentences = splitSentences(text);
  const wordCount = words.length;
  const sentenceCount = Math.max(1, sentences.length);
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const asl = wordCount / sentenceCount;
  const asw = wordCount ? syllables / wordCount : 0;
  const ease = wordCount ? 206.835 - 1.015 * asl - 84.6 * asw : 0;
  const grade = wordCount ? 0.39 * asl + 11.8 * asw - 15.59 : 0;
  const clampedEase = Math.max(0, Math.min(100, ease));
  const label =
    clampedEase >= 80 ? "Very easy" :
    clampedEase >= 65 ? "Easy" :
    clampedEase >= 50 ? "Fairly difficult" :
    clampedEase >= 30 ? "Difficult" : "Very difficult";
  return {
    words: wordCount,
    sentences: sentences.length,
    avgSentenceLength: Math.round(asl * 10) / 10,
    avgSyllables: Math.round(asw * 100) / 100,
    fleschEase: Math.round(clampedEase),
    gradeLevel: Math.max(0, Math.round(grade * 10) / 10),
    label,
    longSentences: sentences.filter((s) => s.split(/\s+/).length > 25).length,
    readingTimeMin: Math.max(1, Math.round(wordCount / 230)),
  };
}

/** Word-level diff used to highlight changed words in the paraphraser output. */
export function diffWords(original: string, rewritten: string): { text: string; changed: boolean }[] {
  const a = original.toLowerCase().match(/[\p{L}\p{N}'’]+/gu) ?? [];
  const known = new Set(a);
  const tokens = rewritten.split(/(\s+)/);
  return tokens.map((token) => {
    if (/^\s+$/.test(token) || !token) return { text: token, changed: false };
    const core = token.toLowerCase().replace(/[^\p{L}\p{N}'’]/gu, "");
    return { text: token, changed: core.length > 0 && !known.has(core) };
  });
}
