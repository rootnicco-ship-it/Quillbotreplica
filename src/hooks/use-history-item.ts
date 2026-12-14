"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import type { HistoryItem } from "@/lib/types";

/** When the URL has ?history=<id>, loads that saved item and passes it to `onLoad`. */
export function useHistoryItem(onLoad: (item: HistoryItem) => void) {
  const params = useSearchParams();
  const id = params.get("history");
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetch(`/api/history/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((item: HistoryItem | null) => {
        if (item && !cancelled) onLoad(item);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only reload when the id changes
  }, [id]);
}

const DRAFT_KEY = "wordloom:draft";

export function saveDraft(text: string) {
  try {
    sessionStorage.setItem(DRAFT_KEY, text);
  } catch {
    // Storage unavailable (private mode): the draft simply isn't carried over.
  }
}

export function takeDraft(): string | null {
  try {
    const text = sessionStorage.getItem(DRAFT_KEY);
    sessionStorage.removeItem(DRAFT_KEY);
    return text;
  } catch {
    return null;
  }
}
