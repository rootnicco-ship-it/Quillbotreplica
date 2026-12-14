import { NextResponse } from "next/server";
import { z } from "zod";
import { getSiteUrl, getStripeConfig } from "@/lib/server/env";
import { getStripe } from "@/lib/server/stripe";
import { getViewer } from "@/lib/server/viewer";

const body = z.object({ interval: z.enum(["monthly", "yearly"]).default("monthly") });

/** Starts a Stripe Checkout session for the Premium subscription. */
export async function POST(request: Request) {
  const config = getStripeConfig();
  const stripe = getStripe();
  if (!config || !stripe) {
    return NextResponse.json({ error: "Payments aren't set up on this site yet. See the README to connect Stripe." }, { status: 503 });
  }
  const { supabase, user, plan } = await getViewer();
  if (!supabase || !user) return NextResponse.json({ error: "Sign in to upgrade." }, { status: 401 });
  if (plan === "premium") return NextResponse.json({ error: "You're already on Premium." }, { status: 400 });

  const parsed = body.safeParse(await request.json().catch(() => ({})));
  const interval = parsed.success ? parsed.data.interval : "monthly";
  const price = interval === "yearly" && config.prices.yearly ? config.prices.yearly : config.prices.monthly;

  const { data: profile } = await supabase.from("profiles").select("stripe_customer_id").eq("id", user.id).maybeSingle();
  const site = getSiteUrl(request);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price, quantity: 1 }],
      success_url: `${site}/dashboard?upgraded=1`,
      cancel_url: `${site}/pricing?canceled=1`,
      client_reference_id: user.id,
      metadata: { user_id: user.id },
      subscription_data: { metadata: { user_id: user.id } },
      ...(profile?.stripe_customer_id
        ? { customer: profile.stripe_customer_id }
        : { customer_email: user.email ?? undefined }),
      allow_promotion_codes: true,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("stripe checkout", e);
    return NextResponse.json({ error: "Could not start checkout. Check the Stripe price IDs." }, { status: 502 });
  }
}
