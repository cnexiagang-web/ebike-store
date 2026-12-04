import { NextResponse } from "next/server";
import { getStripe } from "@/lib/admin/stripe-config";
import { recordOrder } from "@/lib/admin/orders";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = await getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = request.headers.get("stripe-signature");

  if (!webhookSecret || !sig) {
    return NextResponse.json(
      { error: "Webhook signature verification not configured" },
      { status: 400 }
    );
  }

  try {
    const rawBody = await request.text();
    const event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);

    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      const session = event.data.object;
      await recordOrder(stripe, session);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Invalid webhook signature",
      },
      { status: 400 }
    );
  }
}
