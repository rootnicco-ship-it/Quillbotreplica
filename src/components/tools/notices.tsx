"use client";

import Link from "next/link";
import { AlertCircle, FlaskConical, Lock } from "lucide-react";
import { useSession } from "@/components/session-provider";
import type { ApiError } from "@/lib/types";

/** Explains demo mode honestly whenever no AI provider is configured. */
export function DemoNotice({ detail }: { detail?: string }) {
  const { me } = useSession();
  if (!me || me.aiMode === "live") return null;
  return (
    <div className="flex gap-3 rounded-2xl border border-saffron/40 bg-saffron-wash/70 px-4 py-3 text-sm text-[#6b4700]">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong className="font-semibold">Demo mode.</strong> No AI provider is connected, so results come from
        built-in rules on the server and are limited. {detail} The site owner can add an API key to switch on full AI.
      </p>
    </div>
  );
}

export function ErrorNotice({ error }: { error: ApiError | null }) {
  const { me } = useSession();
  if (!error) return null;
  const upsell = error.code === "premium" || error.code === "limit";
  return (
    <div role="alert" className="flex animate-rise gap-3 rounded-2xl border border-ember/25 bg-ember-wash px-4 py-3 text-sm text-ember">
      {upsell ? <Lock className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <div>
        <p>{error.error}</p>
        {upsell && (
          <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-medium">
            <Link href="/pricing" className="underline underline-offset-2">See Premium</Link>
            {!me?.user && me?.authConfigured && (
              <Link href="/signup" className="underline underline-offset-2">Create a free account</Link>
            )}
          </p>
        )}
      </div>
    </div>
  );
}

export function SavedNote({ saved }: { saved: boolean | null }) {
  const { me } = useSession();
  if (saved === null) return null;
  if (saved) {
    return (
      <p className="text-xs text-ink-faint">
        Saved to your <Link href="/dashboard" className="underline underline-offset-2 hover:text-cobalt">history</Link>.
      </p>
    );
  }
  if (!me?.user && me?.authConfigured) {
    return (
      <p className="text-xs text-ink-faint">
        <Link href="/signup" className="underline underline-offset-2 hover:text-cobalt">Create an account</Link> to keep a history of your work.
      </p>
    );
  }
  return null;
}
