import "server-only";
import Stripe from "stripe";
import { getStripeConfig } from "./env";

let stripe: Stripe | null = null;

/** Stripe client, or null when STRIPE_SECRET_KEY is not set. */
export function getStripe() {
  const config = getStripeConfig();
  if (!config) return null;
  stripe ??= new Stripe(config.secretKey);
  return stripe;
}
