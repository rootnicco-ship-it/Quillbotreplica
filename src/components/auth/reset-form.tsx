"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowserClient, isAuthConfigured } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { AuthCard, AuthUnavailable, Field, FormMessage, friendlyAuthError } from "./auth-card";

export function ResetForm() {
  const configured = isAuthConfigured;
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setLoading(true);
    setError(null);
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setLoading(false);
      return setError("This reset link has expired. Request a new one from the Forgot password page.");
    }
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(friendlyAuthError(error.message));
    setDone(true);
    setTimeout(() => router.push("/dashboard"), 1500);
  }

  return (
    <AuthCard title="Choose a new password" footer={<Link href="/forgot-password" className="font-medium text-cobalt hover:underline">Need a new link?</Link>}>
      {!configured ? (
        <AuthUnavailable />
      ) : done ? (
        <FormMessage kind="success">Password updated. Taking you to your dashboard…</FormMessage>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <Field id="password" label="New password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field id="confirm" label="Confirm new password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Spinner />} Update password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
