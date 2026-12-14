"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { MailCheck } from "lucide-react";
import { getSupabaseBrowserClient, isAuthConfigured } from "@/lib/supabase/client";
import { useSession } from "@/components/session-provider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthCard, AuthUnavailable, Field, FormMessage, friendlyAuthError, safeNext } from "./auth-card";

export function SignupForm() {
  const configured = isAuthConfigured;
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const next = safeNext(params.get("next"));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setLoading(false);
    if (error) return setError(friendlyAuthError(error.message));
    if (data.session) {
      await refresh();
      router.push(next);
      router.refresh();
    } else {
      setSent(true);
    }
  }

  return (
    <AuthCard
      title={sent ? "Check your email" : "Create your account"}
      subtitle={sent ? undefined : "Free forever. Save your history and unlock higher limits."}
      footer={<>Already have an account? <Link href="/login" className="font-medium text-cobalt hover:underline">Sign in</Link></>}
    >
      {!configured ? (
        <AuthUnavailable />
      ) : sent ? (
        <div className="space-y-3 text-ink-soft">
          <MailCheck className="h-10 w-10 text-moss" />
          <p>
            We sent a confirmation link to <strong className="text-ink">{email}</strong>. Open it to finish creating your account.
          </p>
          <p className="text-sm">Didn&apos;t get it? Check your spam folder, or wait a minute and sign up again.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@school.edu" />
          <Field id="password" label="Password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          <Field id="confirm" label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Spinner />} Create account
          </Button>
          <p className="text-xs text-ink-faint">
            By creating an account you agree to our <Link href="/terms" className="underline">Terms</Link> and{" "}
            <Link href="/privacy" className="underline">Privacy policy</Link>.
          </p>
        </form>
      )}
    </AuthCard>
  );
}
