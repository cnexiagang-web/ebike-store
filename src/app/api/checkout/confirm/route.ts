import { NextResponse } from "next/server";
import { getStripe } from "@/lib/admin/stripe-config";
import { recordOrder } from "@/lib/admin/orders";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = (searchParams.get("session_id") || "").trim();

    if (!sessionId || !sessionId.startsWith("cs_")) {
      return NextResponse.json(
        { error: "Ugyldig eller manglende ordresesjon." },
        { status: 400 }
      );
    }

    const stripe = await getStripe();
    if (!stripe) {
      return NextResponse.json(
        { error: "Betalingsløsningen er ikke konfigurert." },
        { status: 503 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.status !== "complete") {
      return NextResponse.json(
        { error: "Betalingen er ikke fullført ennå.", status: session.status },
        { status: 402 }
      );
    }

    // Mirror order immediately to Upstash Redis & decrement tracked stock for /admin
    const recorded = await recordOrder(stripe, session).catch(() => null);

    if (recorded) {
      return NextResponse.json({
        ok: true,
        order: {
          orderId: recorded.number,
          paymentStatus: recorded.paymentStatus,
          email: recorded.email,
          name: recorded.name || recorded.shipName,
          address: recorded.address,
          subtotal: Math.round((recorded.subtotal || 0) / 100),
          shippingCost: Math.round((recorded.shipping || 0) / 100),
          total: Math.round((recorded.total || 0) / 100),
          items: (recorded.items || []).map(
            (i: {
              sku?: string;
              title?: string;
              qty?: number;
              unit?: number;
              amount?: number;
            }) => ({
              sku: i.sku || "",
              title: i.title || "Produkt",
              quantity: i.qty || 1,
              unitPrice: Math.round((i.unit || 0) / 100),
              lineTotal: Math.round((i.amount || 0) / 100),
            })
          ),
        },
      });
    }

    // Fallback if Redis is not connected yet: read line items directly from Stripe session
    const { data: lines } = await stripe.checkout.sessions.listLineItems(
      session.id,
      { limit: 100 }
    );
    const ship =
      session.collected_information?.shipping_details || null;

    return NextResponse.json({
      ok: true,
      order: {
        orderId: session.id.slice(-10).toUpperCase(),
        paymentStatus: session.payment_status,
        email: session.customer_details?.email || "",
        name: session.customer_details?.name || ship?.name || "",
        address: ship?.address || session.customer_details?.address || null,
        subtotal: Math.round((session.amount_subtotal || 0) / 100),
        shippingCost: Math.round(
          (session.shipping_cost?.amount_total ?? 0) / 100
        ),
        total: Math.round((session.amount_total || 0) / 100),
        items: lines.map((li) => ({
          sku: "",
          title: li.description || "Produkt",
          quantity: li.quantity || 1,
          unitPrice: Math.round((li.price?.unit_amount || 0) / 100),
          lineTotal: Math.round((li.amount_total || 0) / 100),
        })),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Kunne ikke hente ordrebekreftelse.",
      },
      { status: 400 }
    );
  }
}
