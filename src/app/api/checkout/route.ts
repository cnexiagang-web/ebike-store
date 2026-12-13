import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { Resend } from "resend";
import { getLiveProducts } from "@/data/live-catalog";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { getSettings } from "@/lib/admin/settings";
import { createCodOrder } from "@/lib/admin/orders";

export const runtime = "nodejs";

interface CheckoutItemInput {
  productId?: string;
  variantSku?: string;
  quantity?: number;
}

interface CustomerInput {
  name?: string;
  email?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  postalCode?: string;
  city?: string;
}

interface CheckoutRequestBody {
  customer?: CustomerInput;
  items?: CheckoutItemInput[];
  acceptedTerms?: boolean;
}

const clean = (v: unknown, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function POST(request: Request) {
  try {
    const settings = await getSettings().catch(() => null);
    if (settings && settings.checkoutEnabled === false) {
      return NextResponse.json(
        {
          error:
            "Kassen er midlertidig stengt for vedlikehold. Vennligst prøv igjen litt senere eller kontakt kundeservice.",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as CheckoutRequestBody;
    const rawItems = body.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json({ error: "Handlekurven er tom." }, { status: 400 });
    }
    if (!body.acceptedTerms) {
      return NextResponse.json(
        { error: "Du må godta salgsbetingelsene for å fullføre bestillingen." },
        { status: 400 }
      );
    }

    const c = body.customer || {};
    const customer = {
      name: clean(c.name, 120),
      email: clean(c.email, 160),
      phone: clean(c.phone, 30),
      line1: clean(c.line1, 160),
      line2: clean(c.line2, 160),
      postalCode: clean(c.postalCode, 4),
      city: clean(c.city, 80),
    };
    if (!customer.name || !customer.line1 || !customer.city) {
      return NextResponse.json(
        { error: "Fyll inn navn og fullstendig leveringsadresse." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
      return NextResponse.json(
        { error: "Oppgi en gyldig e-postadresse." },
        { status: 400 }
      );
    }
    if (!/^\d{4}$/.test(customer.postalCode)) {
      return NextResponse.json(
        { error: "Oppgi et gyldig norsk postnummer (4 siffer)." },
        { status: 400 }
      );
    }
    if (customer.phone.replace(/[^\d]/g, "").length < 8) {
      return NextResponse.json(
        { error: "Oppgi et gyldig telefonnummer – sjåføren ringer før levering." },
        { status: 400 }
      );
    }

    const liveProducts = await getLiveProducts();
    const byId = new Map(liveProducts.map((p) => [p.id, p]));
    const bySku = new Map<
      string,
      {
        product: (typeof liveProducts)[number];
        variant: (typeof liveProducts)[number]["variants"][number];
      }
    >();
    for (const p of liveProducts) {
      for (const v of p.variants) bySku.set(v.sku, { product: p, variant: v });
    }

    const items = rawItems.map((entry) => {
      const hit =
        (entry.variantSku ? bySku.get(entry.variantSku) : undefined) ||
        (entry.productId ? bySku.get(entry.productId) : undefined) ||
        (() => {
          const p = entry.productId ? byId.get(entry.productId) : undefined;
          return p && p.variants[0] ? { product: p, variant: p.variants[0] } : undefined;
        })();

      if (!hit) {
        throw new Error(
          `Ugyldig produkt i handlekurven: ${entry.variantSku || entry.productId}`
        );
      }
      const { product, variant } = hit;
      const quantity = Number(entry.quantity);
      if (variant.availability !== "in_stock") {
        throw new Error(`Produktet er dessverre utsolgt: ${product.title}`);
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        throw new Error(`Ugyldig antall for ${product.title}`);
      }
      const title =
        product.variants.length > 1 && variant.title && variant.title !== "Standard"
          ? `${product.title} – ${variant.title}`
          : product.title;
      const unit = Math.round(variant.price * 100);
      return {
        title,
        qty: quantity,
        unit,
        amount: unit * quantity,
        handle: product.slug,
        variantId: variant.id,
        sku: variant.sku,
      };
    });

    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const shipping = Math.round(STORE_CONFIG.shipping.shippingRate * 100);
    const created = Math.floor(Date.now() / 1000);
    const number = `RF${created.toString(36).toUpperCase()}${randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const order = {
      id: `cod_${number}`,
      number,
      created,
      email: customer.email,
      name: customer.name,
      phone: customer.phone,
      address: {
        line1: customer.line1,
        line2: customer.line2 || null,
        postal_code: customer.postalCode,
        city: customer.city,
        country: "NO",
      },
      shipName: customer.name,
      paymentMethod: "cod",
      paymentStatus: "cod",
      paymentIntent: null,
      currency: STORE_CONFIG.currency.toLowerCase(),
      subtotal,
      shipping,
      total: subtotal + shipping,
      shippingMethod: "Stykkgods / hjemlevering – betaling ved levering",
      items,
      status: "open",
      tracking: "",
      carrier: "",
      note: "",
      refunded: 0,
    };

    await createCodOrder(order);

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && !resendKey.includes("your_api_key")) {
      const resend = new Resend(resendKey);
      const from =
        process.env.EMAIL_FROM ||
        `${STORE_CONFIG.brandName} <${STORE_CONFIG.supportEmail}>`;
      const lines = items
        .map((i) => `${i.qty} × ${i.title} – ${formatPrice(i.amount / 100)}`)
        .join("\n");
      const addr = `${customer.name}\n${customer.line1}${customer.line2 ? `\n${customer.line2}` : ""}\n${customer.postalCode} ${customer.city}\nTlf: ${customer.phone}`;
      const total = formatPrice(order.total / 100);
      await Promise.allSettled([
        resend.emails.send({
          from,
          to: customer.email,
          replyTo: STORE_CONFIG.supportEmail,
          subject: `Ordrebekreftelse #${number} – ${STORE_CONFIG.brandName}`,
          text: `Hei ${customer.name},\n\nTakk for bestillingen hos ${STORE_CONFIG.brandName}!\n\n${lines}\nFrakt: Gratis\nÅ betale ved levering: ${total} (totalpris, ingen ekstra avgifter)\n\nBetaling: kontant ved levering. Ha beløpet klart når sjåføren kommer.\n\nLeveringsadresse:\n${addr}\n\nSpørsmål? Svar på denne e-posten eller skriv til ${STORE_CONFIG.supportEmail}.`,
        }),
        resend.emails.send({
          from,
          to: process.env.ORDER_NOTIFY_EMAIL || STORE_CONFIG.supportEmail,
          replyTo: customer.email,
          subject: `[Ny ordre – oppkrav] #${number} ${total}`,
          text: `${lines}\n\nTotalt (kontant ved levering): ${total}\n\n${addr}\nE-post: ${customer.email}`,
        }),
      ]);
    }

    return NextResponse.json({
      ok: true,
      order: {
        orderId: number,
        paymentStatus: "cod",
        email: customer.email,
        name: customer.name,
        address: order.address,
        subtotal: subtotal / 100,
        shippingCost: shipping / 100,
        total: order.total / 100,
        items: items.map((i) => ({
          sku: i.sku,
          title: i.title,
          quantity: i.qty,
          unitPrice: i.unit / 100,
          lineTotal: i.amount / 100,
        })),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Kunne ikke fullføre bestillingen. Prøv igjen.",
      },
      { status: 400 }
    );
  }
}
