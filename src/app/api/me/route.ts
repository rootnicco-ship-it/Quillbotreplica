import { connection, NextResponse } from "next/server";
import type { MeResponse } from "@/lib/types";
import { getAiConfig, getStripeConfig, getSupabaseConfig } from "@/lib/server/env";
import { getViewer } from "@/lib/server/viewer";

export async function GET() {
  // Always run per request: the answer depends on cookies and environment variables.
  await connection();
  const viewer = await getViewer();
  const ai = getAiConfig();
  const body: MeResponse = {
    user: viewer.user ? { id: viewer.user.id, email: viewer.user.email ?? null } : null,
    plan: viewer.plan,
    aiMode: ai ? "live" : "demo",
    aiProvider: ai?.provider ?? null,
    authConfigured: getSupabaseConfig() !== null,
    paymentsConfigured: getStripeConfig() !== null,
  };
  return NextResponse.json(body, { headers: { "cache-control": "no-store" } });
}
