import "server-only";
import { NextResponse } from "next/server";
import { PLAN_LIMITS, TOOL_LABELS, type ToolId } from "@/lib/config";
import type { ApiError, ToolResponse, Usage } from "@/lib/types";
import { AiError } from "./ai-provider";
import { getAiConfig } from "./env";
import { checkBurst, getClientIp, incrementAnonymousUsage } from "./rate-limit";
import { checkPremium, describeMode, outputAsText, PremiumRequiredError, runTool, schemas, type ToolInput } from "./tools";
import { getDailyLimit, getUsageToday } from "./usage";
import { getViewer } from "./viewer";

const MAX_BODY_BYTES = 200_000;

function error(status: number, body: ApiError) {
  return NextResponse.json(body, { status });
}

/** Shared request pipeline for every AI tool endpoint. */
export async function handleToolRequest<T extends ToolId>(tool: T, request: Request) {
  try {
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > MAX_BODY_BYTES) return error(413, { error: "That text is too long to process.", code: "validation" });

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return error(400, { error: "The request was not valid JSON.", code: "validation" });
    }

    const parsed = schemas[tool].safeParse(body);
    if (!parsed.success) {
      return error(400, { error: parsed.error.issues[0]?.message ?? "Invalid request.", code: "validation" });
    }
    const input = parsed.data as ToolInput<T>;

    const ip = getClientIp(request);
    const wait = checkBurst(ip);
    if (wait > 0) {
      return error(429, { error: `You're sending requests too quickly. Try again in ${wait} seconds.`, code: "rate" });
    }

    const viewer = await getViewer();
    const maxChars = PLAN_LIMITS[viewer.plan].maxChars[tool];
    if (input.text.length > maxChars) {
      const upsell = viewer.plan === "free" ? " Premium raises this limit." : "";
      return error(400, {
        error: `${TOOL_LABELS[tool]} accepts up to ${maxChars.toLocaleString()} characters per request. Your text has ${input.text.length.toLocaleString()}.${upsell}`,
        code: "validation",
      });
    }

    try {
      checkPremium(tool, input, viewer.plan);
    } catch (e) {
      if (e instanceof PremiumRequiredError) return error(403, { error: `${e.message} Upgrade to use it.`, code: "premium" });
      throw e;
    }

    const limit = getDailyLimit(viewer, tool);
    const used = await getUsageToday(viewer, tool, ip);
    const usage: Usage = { used, limit, plan: viewer.plan };
    if (used >= limit) {
      const hint = viewer.plan === "free" ? " Upgrade to Premium for a higher limit, or come back tomorrow." : " The limit resets at midnight UTC.";
      return error(429, { error: `You've reached today's limit of ${limit} ${TOOL_LABELS[tool]} requests.${hint}`, code: "limit", usage });
    }

    const live = getAiConfig() !== null;
    const result = await runTool(tool, input, viewer.plan, live);

    incrementAnonymousUsage(ip, tool);
    let saved = false;
    if (viewer.user && viewer.supabase) {
      const { error: insertError } = await viewer.supabase.from("history").insert({
        user_id: viewer.user.id,
        tool,
        mode: describeMode(tool, input),
        input: input.text,
        output: outputAsText(tool, result),
      });
      saved = !insertError;
      if (insertError) console.error("Could not save history", insertError.message);
    }

    const response: ToolResponse<T> = { result, demo: !live, usage: { ...usage, used: used + 1 }, saved };
    return NextResponse.json(response);
  } catch (e) {
    if (e instanceof AiError) {
      return error(e.status, { error: e.message, code: "provider" });
    }
    console.error(`[${tool}] unexpected error`, e);
    return error(500, { error: "Something went wrong on our side. Try again in a moment.", code: "server" });
  }
}
