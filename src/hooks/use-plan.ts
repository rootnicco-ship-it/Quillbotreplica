"use client";

import { useSession } from "@/components/session-provider";
import { PLAN_LIMITS, type ToolId } from "@/lib/config";

export function usePlan(tool: ToolId) {
  const { me } = useSession();
  const plan = me?.plan ?? "free";
  return { plan, isPremium: plan === "premium", maxChars: PLAN_LIMITS[plan].maxChars[tool] };
}
