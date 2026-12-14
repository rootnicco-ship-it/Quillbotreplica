"use client";

import { useCallback, useRef, useState } from "react";
import type { ToolId } from "@/lib/config";
import type { ApiError, ToolResponse, Usage } from "@/lib/types";

const ENDPOINTS: Record<ToolId, string> = {
  paraphrase: "/api/ai/paraphrase",
  grammar: "/api/ai/grammar",
  summarize: "/api/ai/summarize",
  translate: "/api/ai/translate",
  assist: "/api/ai/assist",
};

/** Calls one of the AI tool endpoints and tracks loading, errors and usage. */
export function useTool<T extends ToolId>(tool: T) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [demo, setDemo] = useState<boolean | null>(null);
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(
    async (body: Record<string, unknown>): Promise<ToolResponse<T> | null> => {
      controller.current?.abort();
      const ctrl = new AbortController();
      controller.current = ctrl;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(ENDPOINTS[tool], {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
          signal: ctrl.signal,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data) {
          const err: ApiError = data?.error ? data : { error: "Something went wrong. Try again.", code: "server" };
          setError(err);
          if (err.usage) setUsage(err.usage);
          return null;
        }
        const response = data as ToolResponse<T>;
        setUsage(response.usage);
        setDemo(response.demo);
        return response;
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          setError({ error: "Couldn't reach the server. Check your internet connection and try again.", code: "server" });
        }
        return null;
      } finally {
        if (controller.current === ctrl) setLoading(false);
      }
    },
    [tool],
  );

  return { run, loading, error, setError, usage, demo };
}
