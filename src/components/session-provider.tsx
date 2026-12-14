"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { MeResponse } from "@/lib/types";

interface SessionValue {
  me: MeResponse | null;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<SessionValue>({ me: null, loading: true, refresh: async () => {} });

/** Loads who is signed in, their plan, and whether AI/auth/payments are configured. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { cache: "no-store" });
      if (res.ok) setMe(await res.json());
    } catch {
      // Network error: keep the previous state.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads session once on mount
    refresh();
  }, [refresh]);

  return <SessionContext.Provider value={{ me, loading, refresh }}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
