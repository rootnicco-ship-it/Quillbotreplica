import "server-only";
import { getAiConfig } from "./env";

export class AiError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

interface CompletionRequest {
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
}

const TIMEOUT_MS = 45_000;

/**
 * Sends one prompt to the configured AI provider and returns the text reply.
 * Uses plain fetch so no provider SDK is required. Runs only on the server.
 */
export async function complete({ system, prompt, maxTokens = 2048, temperature = 0.7 }: CompletionRequest) {
  const config = getAiConfig();
  if (!config) throw new AiError("No AI provider is configured.", 503);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    if (config.provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          "x-api-key": config.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: maxTokens,
          temperature,
          system,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new AiError(providerMessage(res.status, data?.error?.message), res.status === 429 ? 429 : 502);
      const text = (data?.content ?? [])
        .filter((block: { type: string }) => block.type === "text")
        .map((block: { text: string }) => block.text)
        .join("");
      if (!text) throw new AiError("The AI provider returned an empty response.");
      return text.trim();
    }

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model,
        max_tokens: maxTokens,
        temperature,
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new AiError(providerMessage(res.status, data?.error?.message), res.status === 429 ? 429 : 502);
    const text: string | undefined = data?.choices?.[0]?.message?.content;
    if (!text) throw new AiError("The AI provider returned an empty response.");
    return text.trim();
  } catch (err) {
    if (err instanceof AiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AiError("The AI provider took too long to respond. Try again with shorter text.", 504);
    }
    throw new AiError("Could not reach the AI provider. Check your connection and API key.");
  } finally {
    clearTimeout(timer);
  }
}

function providerMessage(status: number, detail?: string) {
  if (status === 401 || status === 403) return "The AI provider rejected the API key. Check the key in your environment variables.";
  if (status === 429) return "The AI provider is rate limiting requests. Wait a moment and try again.";
  if (status === 404) return "The configured AI model was not found. Check the AI_MODEL environment variable.";
  console.error("AI provider error", status, detail);
  return "The AI provider returned an error. Try again in a moment.";
}

/** Pulls the first JSON object or array out of a model reply (models sometimes add code fences). */
export function extractJson<T>(text: string): T {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) throw new AiError("The AI response could not be read. Try again.");
  const open = cleaned[start];
  const close = open === "{" ? "}" : "]";
  const end = cleaned.lastIndexOf(close);
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    throw new AiError("The AI response could not be read. Try again.");
  }
}
