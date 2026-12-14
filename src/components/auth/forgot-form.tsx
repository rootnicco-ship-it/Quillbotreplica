"use client";

import Link from "next/link";
import { useState } from "react";
import { getSupabaseBrowserClient, isAuthConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthCard, AuthUnavailable, Field, FormMessage, friendlyAuthError } from "./auth-card";

export function ForgotForm() {
  const configured = isAuthConfigured;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) setError(friendlyAuthError(error.message));
    else setSent(true);
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email and we'll send you a link to choose a new password."
      footer={<Link href="/login" className="font-medium text-cobalt hover:underline">Back to sign in</Link>}
    >
      {!configured ? (
        <AuthUnavailable />
      ) : sent ? (
        <FormMessage kind="success">If an account exists for {email}, a reset link is on its way. It expires in one hour.</FormMessage>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <Field id="email" label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Spinner />} Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
