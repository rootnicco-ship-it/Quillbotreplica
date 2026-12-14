import "server-only";
import { BURST_LIMIT, type ToolId } from "@/lib/config";

// In-memory counters. On serverless hosts each instance keeps its own memory, so these
// limits are "best effort" for anonymous visitors. Signed-in usage is counted in the
// database (see usage.ts), which is exact.

const burst = new Map<string, number[]>();
const daily = new Map<string, number>();

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Returns seconds to wait if the caller has made too many requests in the last minute. */
export function checkBurst(key: string): number {
  const now = Date.now();
  const recent = (burst.get(key) ?? []).filter((t) => now - t < BURST_LIMIT.windowMs);
  if (recent.length >= BURST_LIMIT.requests) {
    burst.set(key, recent);
    return Math.ceil((BURST_LIMIT.windowMs - (now - recent[0])) / 1000);
  }
  recent.push(now);
  burst.set(key, recent);
  if (burst.size > 5000) {
    for (const [k, times] of burst) if (times.every((t) => now - t > BURST_LIMIT.windowMs)) burst.delete(k);
  }
  return 0;
}

export function getAnonymousUsage(key: string, tool: ToolId) {
  return daily.get(`${today()}:${tool}:${key}`) ?? 0;
}

export function incrementAnonymousUsage(key: string, tool: ToolId) {
  const k = `${today()}:${tool}:${key}`;
  daily.set(k, (daily.get(k) ?? 0) + 1);
  if (daily.size > 20000) {
    const prefix = today();
    for (const key of daily.keys()) if (!key.startsWith(prefix)) daily.delete(key);
  }
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}
