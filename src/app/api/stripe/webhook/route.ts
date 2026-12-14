import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeConfig } from "@/lib/server/env";
import { getStripe } from "@/lib/server/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

/**
 * Receives events from Stripe and updates each user's plan in Supabase.
 * Stripe signs every event; unsigned or tampered requests are rejected.
 */
export async function POST(request: Request) {
  const config = getStripeConfig();
  const stripe = getStripe();
  const admin = createSupabaseAdminClient();
  if (!config?.webhookSecret || !stripe || !admin) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, config.webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  const setPlan = async (userId: string, fields: Record<string, unknown>) => {
    const { error } = await admin.from("profiles").update(fields).eq("id", userId);
    if (error) throw new Error(error.message);
  };

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.client_reference_id ?? session.metadata?.user_id;
        if (userId) {
          await setPlan(userId, {
            plan: "premium",
            plan_expires_at: null,
            stripe_customer_id: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
            stripe_subscription_id: typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null,
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const userId = sub.metadata?.user_id;
        if (userId) {
          const active = event.type !== "customer.subscription.deleted" && ["active", "trialing", "past_due"].includes(sub.status);
          await setPlan(userId, { plan: active ? "premium" : "free", stripe_subscription_id: sub.id });
        }
        break;
      }
    }
  } catch (e) {
    console.error("stripe webhook", e);
    return NextResponse.json({ error: "Could not update the subscription." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
