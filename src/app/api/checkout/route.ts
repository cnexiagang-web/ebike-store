import { NextResponse } from "next/server";
import { getLiveProducts } from "@/data/live-catalog";
import { STORE_CONFIG } from "@/config/store";
import { getStripe, getStripeConfig } from "@/lib/admin/stripe-config";
import { getSettings } from "@/lib/admin/settings";

export const runtime = "nodejs";

interface CheckoutItemInput {
  productId?: string;
  variantSku?: string;
  quantity?: number;
}

interface CheckoutRequestBody {
  email?: string;
  mode?: "embedded" | "hosted";
  items?: CheckoutItemInput[];
}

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

    const [stripe, stripeCfg] = await Promise.all([
      getStripe(),
      getStripeConfig(),
    ]);
    if (!stripe) {
      return NextResponse.json(
        {
          error:
            "Betalingsløsningen (Stripe) er ikke aktivert ennå. Kontakt kundeservice eller legg inn Stripe-nøkler i adminpanelet (/admin/stripe).",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as CheckoutRequestBody;
    const rawItems = body.items;
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Handlekurven er tom." },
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
      for (const v of p.variants) {
        bySku.set(v.sku, { product: p, variant: v });
      }
    }

    const baseUrl = STORE_CONFIG.siteUrl;
    let hasBulky = false;

    const lineItems = rawItems.map((entry) => {
      const hit =
        (entry.variantSku ? bySku.get(entry.variantSku) : undefined) ||
        (entry.productId ? bySku.get(entry.productId) : undefined) ||
        (() => {
          const p = entry.productId ? byId.get(entry.productId) : undefined;
          return p && p.variants[0]
            ? { product: p, variant: p.variants[0] }
            : undefined;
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

      if (product.bulkyItem) hasBulky = true;

      const displayName =
        product.variants.length > 1 &&
        variant.title &&
        variant.title !== "Standard"
          ? `${product.title} – ${variant.title}`
          : product.title;

      const imgPath = variant.image || product.images.primary;
      const absImg = imgPath.startsWith("http")
        ? imgPath
        : `${baseUrl}${imgPath}`;

      return {
        quantity,
        price_data: {
          currency: STORE_CONFIG.currency.toLowerCase(),
          unit_amount: Math.round(variant.price * 100), // NOK -> øre
          product_data: {
            name: displayName.slice(0, 200),
            images: absImg.startsWith("https://") ? [absImg] : [],
            metadata: {
              handle: product.slug,
              variant_id: variant.id,
              sku: variant.sku,
            },
          },
        },
      };
    });

    const shippingLabel = hasBulky
      ? "Gratis stykkgods / hjemlevering (Norge)"
      : "Gratis standard levering (Norge)";

    const customerEmail =
      body.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
        ? body.email.trim()
        : undefined;

    const commonParams = {
      mode: "payment" as const,
      locale: "nb" as const,
      line_items: lineItems,
      ...(customerEmail ? { customer_email: customerEmail } : {}),
      billing_address_collection: "auto" as const,
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: ["NO" as const],
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount" as const,
            fixed_amount: {
              amount: Math.round(STORE_CONFIG.shipping.shippingRate * 100),
              currency: STORE_CONFIG.currency.toLowerCase(),
            },
            display_name: shippingLabel,
            delivery_estimate: {
              minimum: {
                unit: "business_day" as const,
                value:
                  STORE_CONFIG.shipping.handlingDaysMin +
                  STORE_CONFIG.shipping.transitDaysMin,
              },
              maximum: {
                unit: "business_day" as const,
                value:
                  STORE_CONFIG.shipping.handlingDaysMax +
                  STORE_CONFIG.shipping.transitDaysMax,
              },
            },
          },
        },
      ],
    };

    const publishableKey = (stripeCfg.publishableKey || "").trim();
    const useEmbedded = Boolean(publishableKey) && body.mode !== "hosted";

    if (useEmbedded) {
      const session = await stripe.checkout.sessions.create({
        ...commonParams,
        ui_mode: "embedded_page" as unknown as NonNullable<
          Parameters<typeof stripe.checkout.sessions.create>[0]
        >["ui_mode"],
        return_url: `${baseUrl}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      });

      if (!session.client_secret) {
        throw new Error("Kunne ikke opprette innebygd Stripe betalingssesjon.");
      }

      return NextResponse.json({
        ok: true,
        embedded: true,
        clientSecret: session.client_secret,
        publishableKey,
        id: session.id,
      });
    }

    const session = await stripe.checkout.sessions.create({
      ...commonParams,
      success_url: `${baseUrl}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout?cancelled=1`,
    });

    if (!session.url) {
      throw new Error("Kunne ikke opprette Stripe betalingssesjon.");
    }

    return NextResponse.json({
      ok: true,
      embedded: false,
      url: session.url,
      id: session.id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Kunne ikke starte betalingen. Prøv igjen.",
      },
      { status: 400 }
    );
  }
}
