// Central product configuration: brand, tools, writing modes, plans and limits.
// Shared by the browser and the server, so it must never contain secrets.

export const BRAND = {
  name: "Wordloom",
  tagline: "Weave clearer writing",
  description:
    "Wordloom is an AI writing assistant that paraphrases, checks grammar, summarizes and translates your writing in seconds.",
};

export type Plan = "free" | "premium";

export type ToolId = "paraphrase" | "grammar" | "summarize" | "translate" | "assist";

export const TOOL_LABELS: Record<ToolId, string> = {
  paraphrase: "Paraphraser",
  grammar: "Grammar Checker",
  summarize: "Summarizer",
  translate: "Translator",
  assist: "Writing Assistant",
};

export const TOOL_PATHS: Record<ToolId, string> = {
  paraphrase: "/paraphraser",
  grammar: "/grammar-checker",
  summarize: "/summarizer",
  translate: "/translator",
  assist: "/writing-assistant",
};

/* ---------------------------------------------------------------- Paraphraser */

export const PARAPHRASE_MODES = [
  { id: "standard", label: "Standard", description: "Balanced rewording that keeps your meaning.", premium: false },
  { id: "fluency", label: "Fluency", description: "Fixes awkward phrasing so it reads smoothly.", premium: false },
  { id: "natural", label: "Natural", description: "Sounds like a person wrote it, not a template.", premium: false },
  { id: "simple", label: "Simple", description: "Plain words and short sentences.", premium: false },
  { id: "formal", label: "Formal", description: "Polished wording for official writing.", premium: true },
  { id: "academic", label: "Academic", description: "Precise, objective tone for essays and papers.", premium: true },
  { id: "professional", label: "Professional", description: "Clear and confident for work emails and reports.", premium: true },
  { id: "creative", label: "Creative", description: "Fresh, vivid word choices.", premium: true },
  { id: "concise", label: "Concise", description: "Cuts filler and says it in fewer words.", premium: true },
  { id: "expand", label: "Expand", description: "Adds detail and explanation.", premium: true },
] as const;

export type ParaphraseMode = (typeof PARAPHRASE_MODES)[number]["id"];

/* ---------------------------------------------------------------- Summarizer */

export const SUMMARY_LENGTHS = [
  { id: "short", label: "Short", premium: false },
  { id: "medium", label: "Medium", premium: false },
  { id: "detailed", label: "Detailed", premium: true },
] as const;
export type SummaryLength = (typeof SUMMARY_LENGTHS)[number]["id"];

/* ---------------------------------------------------------------- Translator */

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "nl", label: "Dutch" },
  { code: "pl", label: "Polish" },
  { code: "ru", label: "Russian" },
  { code: "uk", label: "Ukrainian" },
  { code: "tr", label: "Turkish" },
  { code: "ar", label: "Arabic" },
  { code: "hi", label: "Hindi" },
  { code: "zh", label: "Chinese (Simplified)" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "vi", label: "Vietnamese" },
  { code: "id", label: "Indonesian" },
  { code: "sv", label: "Swedish" },
  { code: "el", label: "Greek" },
] as const;
export type LanguageCode = (typeof LANGUAGES)[number]["code"];

export function languageLabel(code: string) {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

/* ---------------------------------------------------------------- Writing assistant */

export const ASSIST_ACTIONS = [
  { id: "improve", label: "Improve paragraph", description: "Tighten wording, flow and clarity.", premium: false },
  { id: "natural", label: "Sound more natural", description: "Remove stiff or robotic phrasing.", premium: false },
  { id: "shorten", label: "Shorten", description: "Keep the point, lose the padding.", premium: false },
  { id: "expand", label: "Expand", description: "Develop ideas with more detail.", premium: false },
  { id: "essay", label: "Rewrite essay", description: "Restructure a full essay for clarity and flow.", premium: true },
  { id: "introduction", label: "Improve introduction", description: "Stronger hook and a clear thesis.", premium: true },
  { id: "conclusion", label: "Improve conclusion", description: "Wrap up with a confident final thought.", premium: true },
  { id: "transitions", label: "Improve transitions", description: "Smoother links between sentences and ideas.", premium: true },
  { id: "tone", label: "Change tone", description: "Rewrite in the tone you choose.", premium: true },
  { id: "alternatives", label: "Alternative structures", description: "Three different ways to build the same sentences.", premium: true },
] as const;
export type AssistAction = (typeof ASSIST_ACTIONS)[number]["id"];

export const TONES = [
  "Friendly",
  "Confident",
  "Formal",
  "Casual",
  "Persuasive",
  "Empathetic",
  "Enthusiastic",
  "Neutral",
] as const;
export type Tone = (typeof TONES)[number];

/* ---------------------------------------------------------------- Plans & limits */

export interface PlanLimits {
  /** Requests per tool per day. */
  daily: Record<ToolId, number>;
  /** Maximum characters of input per request. */
  maxChars: Record<ToolId, number>;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    daily: { paraphrase: 25, grammar: 25, summarize: 15, translate: 25, assist: 10 },
    maxChars: { paraphrase: 3000, grammar: 5000, summarize: 8000, translate: 3000, assist: 3000 },
  },
  premium: {
    daily: { paraphrase: 500, grammar: 500, summarize: 300, translate: 500, assist: 300 },
    maxChars: { paraphrase: 15000, grammar: 20000, summarize: 40000, translate: 15000, assist: 15000 },
  },
};

/** Short-term burst protection applied to every visitor, per IP address. */
export const BURST_LIMIT = { requests: 20, windowMs: 60_000 };

export const PRICING = {
  monthly: { price: 9.99, label: "per month" },
  yearly: { price: 79.99, label: "per year", perMonth: 6.67 },
};
