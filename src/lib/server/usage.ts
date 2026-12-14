import "server-only";
import { PLAN_LIMITS, type ToolId } from "@/lib/config";
import { getAnonymousUsage } from "./rate-limit";
import type { Viewer } from "./viewer";

/** How many requests the viewer has made with a tool today (UTC). */
export async function getUsageToday(viewer: Viewer, tool: ToolId, ip: string): Promise<number> {
  if (viewer.user && viewer.supabase) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const { count, error } = await viewer.supabase
      .from("history")
      .select("id", { count: "exact", head: true })
      .eq("user_id", viewer.user.id)
      .eq("tool", tool)
      .gte("created_at", start.toISOString());
    if (!error && typeof count === "number") return count;
  }
  return getAnonymousUsage(ip, tool);
}

export function getDailyLimit(viewer: Viewer, tool: ToolId) {
  return PLAN_LIMITS[viewer.plan].daily[tool];
}
