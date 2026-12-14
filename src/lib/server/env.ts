import "server-only";

// Reads configuration from environment variables. Only import this on the server:
// secret keys must never be bundled into browser JavaScript.

export type AiProvider = "anthropic" | "openai";

export function getAiConfig():
  | { provider: AiProvider; apiKey: string; model: string }
  | null {
  const requested = (process.env.AI_PROVIDER || "").toLowerCase().trim();
  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  const pick = (p: AiProvider) => {
    if (p === "anthropic" && anthropicKey) {
      return { provider: p, apiKey: anthropicKey, model: process.env.AI_MODEL?.trim() || "claude-haiku-4-5" };
    }
    if (p === "openai" && openaiKey) {
      return { provider: p, apiKey: openaiKey, model: process.env.AI_MODEL?.trim() || "gpt-4o-mini" };
    }
    return null;
  };

  if (requested === "anthropic" || requested === "openai") return pick(requested);
  // No explicit provider: use whichever key is present.
  return pick("anthropic") ?? pick("openai");
}

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function getSupabaseServiceKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

export function getStripeConfig() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const monthly = process.env.STRIPE_PRICE_ID_MONTHLY?.trim();
  const yearly = process.env.STRIPE_PRICE_ID_YEARLY?.trim();
  if (!secretKey || !monthly) return null;
  return {
    secretKey,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() || null,
    prices: { monthly, yearly: yearly || null },
  };
}

export function getSiteUrl(request?: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (request) return new URL(request.url).origin;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
