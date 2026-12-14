import type { Plan, ToolId } from "./config";

export type IssueType = "spelling" | "grammar" | "punctuation" | "style" | "clarity";

export interface GrammarIssue {
  id: string;
  start: number;
  end: number;
  original: string;
  replacement: string;
  type: IssueType;
  message: string;
}

export interface ParaphraseResult {
  text: string;
}
export interface GrammarResult {
  issues: GrammarIssue[];
  correctedText: string;
}
export interface SummaryResult {
  summary: string;
  bullets: string[];
  keyIdeas: string[];
  mainArgument: string;
}
export interface TranslateResult {
  text: string;
  note?: string;
}
export interface AssistResult {
  text: string;
  alternatives?: string[];
}

export interface ToolResults {
  paraphrase: ParaphraseResult;
  grammar: GrammarResult;
  summarize: SummaryResult;
  translate: TranslateResult;
  assist: AssistResult;
}

export interface Usage {
  used: number;
  limit: number;
  plan: Plan;
}

export interface ToolResponse<T extends ToolId> {
  result: ToolResults[T];
  demo: boolean;
  usage: Usage;
  saved: boolean;
}

export interface ApiError {
  error: string;
  code?: "limit" | "premium" | "validation" | "rate" | "provider" | "server";
  usage?: Usage;
}

export interface MeResponse {
  user: { id: string; email: string | null } | null;
  plan: Plan;
  aiMode: "live" | "demo";
  aiProvider: string | null;
  authConfigured: boolean;
  paymentsConfigured: boolean;
}

export interface HistoryItem {
  id: string;
  tool: ToolId;
  mode: string | null;
  input: string;
  output: string;
  created_at: string;
}
