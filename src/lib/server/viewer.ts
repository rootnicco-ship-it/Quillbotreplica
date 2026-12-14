import "server-only";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Plan } from "@/lib/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface Viewer {
  supabase: SupabaseClient | null;
  user: User | null;
  plan: Plan;
}

/** Works out who is making the request and which plan they are on. */
export async function getViewer(): Promise<Viewer> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null, plan: "free" };

  const { data, error } = await supabase.auth.getUser();
  const user = error ? null : data.user;
  if (!user) return { supabase, user: null, plan: "free" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, plan_expires_at")
    .eq("id", user.id)
    .maybeSingle();

  let plan: Plan = profile?.plan === "premium" ? "premium" : "free";
  if (plan === "premium" && profile?.plan_expires_at && new Date(profile.plan_expires_at) < new Date()) {
    plan = "free";
  }
  return { supabase, user, plan };
}
