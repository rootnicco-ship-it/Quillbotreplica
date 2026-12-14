"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowserClient, isAuthConfigured } from "@/lib/supabase/client";
import { useSession } from "@/components/session-provider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthCard, AuthUnavailable, Field, FormMessage, friendlyAuthError, safeNext } from "./auth-card";

export function LoginForm() {
  const configured = isAuthConfigured;
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") === "link" ? "That link has expired or was already used. Request a new one." : null);
  const next = safeNext(params.get("next"));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setError(friendlyAuthError(error.message));
      setLoading(false);
      return;
    }
    await refresh();
    router.push(next);
    router.refresh();
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to see your saved writing and plan."
      footer={<>New to Wordloom? <Link href={`/signup${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-medium text-cobalt hover:underline">Create an account</Link></>}
    >
      {!configured ? (
        <AuthUnavailable />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
          <Field id="password" label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-sm font-medium text-cobalt hover:underline">Forgot password?</Link>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Spinner />} Sign in
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
