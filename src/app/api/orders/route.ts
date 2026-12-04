import { NextResponse } from "next/server";
import { Resend } from "resend";
import { resolveProductVariant } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";

interface OrderRequestBody {
  customer?: {
    fullName?: string;
    email?: string;
    street?: string;
    postalCode?: string;
    city?: string;
    country?: string;
    notes?: string;
  };
  items?: Array<{
    productId?: string;
    variantSku?: string;
    quantity?: number;
  }>;
}

function generateOrderId(): string {
  const year = new Date().getFullYear();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `RF-${year}-${randomPart}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as OrderRequestBody;
    const customer = body.customer;
    const rawItems = body.items;

    if (
      !customer?.fullName?.trim() ||
      !customer?.email?.trim() ||
      !customer?.street?.trim() ||
      !customer?.postalCode?.trim() ||
      !customer?.city?.trim()
    ) {
      return NextResponse.json(
        { error: "Vennligst fyll ut alle obligatoriske leveringsfelt." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      return NextResponse.json(
        { error: "Vennligst oppgi en gyldig e-postadresse." },
        { status: 400 }
      );
    }

    if (!/^\d{4}$/.test(customer.postalCode.trim())) {
      return NextResponse.json(
        { error: "Norsk postnummer må bestå av 4 siffer." },
        { status: 400 }
      );
    }

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Handlekurven er tom." },
        { status: 400 }
      );
    }

    // Re-calculate prices strictly server-side from catalog.json
    const verifiedItems = rawItems.map((entry) => {
      const resolved = entry.productId
        ? resolveProductVariant(entry.productId, entry.variantSku)
        : entry.variantSku
        ? resolveProductVariant(entry.variantSku)
        : undefined;
      const quantity = Number(entry.quantity);

      if (!resolved) {
        throw new Error(`Ugyldig produkt-ID: ${entry.productId || entry.variantSku}`);
      }
      const { product, variant } = resolved;
      if (variant.availability !== "in_stock") {
        throw new Error(`Produktet er utsolgt: ${product.title}`);
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        throw new Error(`Ugyldig antall for ${product.title}`);
      }

      const displayTitle =
        product.variants.length > 1 && variant.title
          ? `${product.title} (${variant.title})`
          : product.title;

      return {
        productId: product.id,
        sku: variant.sku,
        title: displayTitle,
        quantity,
        unitPrice: variant.price,
        lineTotal: variant.price * quantity,
      };
    });

    const subtotal = verifiedItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const shippingCost = STORE_CONFIG.shipping.shippingRate;
    const codFee = STORE_CONFIG.payment.codFee;
    const total = subtotal + shippingCost + codFee;

    const order = {
      orderId: generateOrderId(),
      createdAt: new Date().toISOString(),
      paymentMethod: STORE_CONFIG.payment.methodLabel,
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        street: customer.street.trim(),
        postalCode: customer.postalCode.trim(),
        city: customer.city.trim(),
        country: STORE_CONFIG.businessAddress.country,
        notes: customer.notes?.trim() || "",
      },
      items: verifiedItems,
      subtotal,
      shippingCost,
      codFee,
      total,
    };

    const resendKey = process.env.RESEND_API_KEY;
    const emailFrom =
      process.env.EMAIL_FROM ||
      `${STORE_CONFIG.brandName} <${STORE_CONFIG.supportEmail}>`;
    const merchantEmail =
      process.env.ORDER_NOTIFY_EMAIL || STORE_CONFIG.supportEmail;

    if (resendKey && !resendKey.includes("your_api_key")) {
      const resend = new Resend(resendKey);
      const itemLines = verifiedItems
        .map(
          (i) =>
            `- ${i.title} (SKU: ${i.sku}) × ${i.quantity}: ${formatPrice(
              i.lineTotal
            )}`
        )
        .join("\n");

      const customerText = `Hei ${order.customer.fullName},

Takk for din bestilling hos ${STORE_CONFIG.brandName}!

Ordrenummer: ${order.orderId}
Betalingsmåte: ${order.paymentMethod} (0 kr oppkravsgebyr)

Bestilte varer:
${itemLines}

Frakt: ${shippingCost === 0 ? "Gratis (0 kr)" : formatPrice(shippingCost)}
Totalt å betale ved levering: ${formatPrice(total)}

Leveringsadresse:
${order.customer.fullName}
${order.customer.street}
${order.customer.postalCode} ${order.customer.city}, ${order.customer.country}

Forventet behandlingstid: ${STORE_CONFIG.shipping.handlingDaysMin}–${STORE_CONFIG.shipping.handlingDaysMax} virkedager.
Forventet leveringstid: ${STORE_CONFIG.shipping.transitDaysMin}–${STORE_CONFIG.shipping.transitDaysMax} virkedager.

Har du spørsmål? Svar på denne e-posten eller send e-post til ${STORE_CONFIG.supportEmail}.

Med vennlig hilsen,
${STORE_CONFIG.legalBusinessName}
${STORE_CONFIG.businessAddress.formatted}
${STORE_CONFIG.siteUrl}`;

      const merchantText = `Ny COD-bestilling mottatt: ${order.orderId}

Kunde: ${order.customer.fullName}
E-post: ${order.customer.email}
Adresse: ${order.customer.street}, ${order.customer.postalCode} ${order.customer.city}, ${order.customer.country}
Leveringsbeskjed: ${order.customer.notes || "(ingen)"}

Varer:
${itemLines}

Totalt å kreve ved levering (COD): ${formatPrice(total)}`;

      await Promise.allSettled([
        resend.emails.send({
          from: emailFrom,
          to: order.customer.email,
          replyTo: STORE_CONFIG.supportEmail,
          subject: `Ordrebekreftelse ${order.orderId} – ${STORE_CONFIG.brandName}`,
          text: customerText,
        }),
        resend.emails.send({
          from: emailFrom,
          to: merchantEmail,
          replyTo: order.customer.email,
          subject: `Ny bestilling ${order.orderId} (${formatPrice(total)} COD)`,
          text: merchantText,
        }),
      ]);
    } else {
      console.info("[COD Order Recorded - Resend not configured]", order);
    }

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Kunne ikke behandle bestillingen.",
      },
      { status: 400 }
    );
  }
}
