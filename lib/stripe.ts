import Stripe from "stripe";

// Pinned to the API version this SDK release (stripe@23) is typed against.
export const stripe = new Stripe(process.env.STRIPE_API_KEY!, {
  apiVersion: "2026-10-28.endive",
  typescript: true,
});
