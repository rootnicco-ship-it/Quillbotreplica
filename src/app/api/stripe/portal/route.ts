import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/server/env";
import { getStripe } from "@/lib/server/stripe";
import { getViewer } from "@/lib/server/viewer";

/** Opens the Stripe customer portal so subscribers can manage or cancel. */
export async function POST(request: Request) {
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Payments aren't set up on this site yet." }, { status: 503 });
  const { supabase, user } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("stripe_customer_id").eq("id", user.id).maybeSingle();
  if (!profile?.stripe_customer_id) return NextResponse.json({ error: "No subscription found for this account." }, { status: 404 });

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${getSiteUrl(request)}/dashboard`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("stripe portal", e);
    return NextResponse.json({ error: "Could not open the billing portal." }, { status: 502 });
  }
}
