"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CreditCard,
  Lock,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { sendEvent } from "@/components/admin/Tracker";

function addBusinessDays(startDate: Date, businessDays: number): Date {
  const d = new Date(startDate);
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d;
}

function formatNoShortDate(d: Date): string {
  const weekdays = ["søn.", "man.", "tir.", "ons.", "tor.", "fre.", "lør."];
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${weekdays[d.getDay()]} ${dd}.${mm}.`;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const cancelled = searchParams.get("cancelled") === "1";

  const { items, subtotal, shippingCost, total, isHydrated } = useCart();

  const [email, setEmail] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deliveryRange, setDeliveryRange] = useState<string | null>(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    const minDays =
      STORE_CONFIG.shipping.handlingDaysMin +
      STORE_CONFIG.shipping.transitDaysMin;
    const maxDays =
      STORE_CONFIG.shipping.handlingDaysMax +
      STORE_CONFIG.shipping.transitDaysMax;
    const now = new Date();
    setDeliveryRange(
      `${formatNoShortDate(addBusinessDays(now, minDays))} – ${formatNoShortDate(addBusinessDays(now, maxDays))}`
    );
  }, []);

  // Track anonymous checkout start event once for /admin funnel
  useEffect(() => {
    if (isHydrated && items.length > 0 && !trackedRef.current) {
      trackedRef.current = true;
      sendEvent({ e: "co", p: "/checkout" });
    }
  }, [isHydrated, items.length]);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
        Laster kassen…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Ingen produkter i handlekurven
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Legg til minst ett produkt før du går til kassen.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[#c8102e] px-6 py-3 text-sm font-bold text-white hover:bg-[#a90d26]"
        >
          Tilbake til butikken
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!acceptedTerms) {
      setError(
        "Du må bekrefte at du har lest salgsbetingelsene, frakt- og returvilkårene."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim() || undefined,
          items: items.map((i) => ({
            productId: i.product.id,
            variantSku: i.variant.sku,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(
          data.error || "Kunne ikke starte sikker betaling. Prøv igjen."
        );
      }

      window.location.href = data.url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Noe gikk galt. Vennligst prøv igjen."
      );
      setSubmitting(false);
    }
  };

  const hasBulky = items.some((i) => i.product.bulkyItem);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Sikker kasse
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Gratis levering i hele Fastlands-Norge · Kryptert betaling via
            Stripe (0 kr gebyr).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f0] px-3.5 py-1.5 text-xs font-semibold text-[#14532d]">
          <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
          På lager · Klar for utsendelse
        </span>
      </div>

      {cancelled && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            Betalingen ble avbrutt – ingen beløp er belastet, og varene dine
            ligger fortsatt klare i handlekurven.
          </p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              1. Kontaktinformasjon
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Leveringsadresse og telefonnummer fylles inn trygt i Stripe
              Checkout (levering kun til Norge).
            </p>
            <div className="mt-4">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700"
              >
                E-postadresse for ordrebekreftelse og sporing *
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ola@eksempel.no"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Delivery summary */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-bold text-slate-900">
              2. Levering (Fastlands-Norge)
            </h2>
            <div className="mt-3 rounded-xl bg-[#eef7f0] px-4 py-3.5 text-sm text-[#14532d]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  🚚 Bestill i dag,{" "}
                  <span className="font-bold">
                    {deliveryRange
                      ? `levert hos deg ${deliveryRange}`
                      : `levert innen ${STORE_CONFIG.shipping.handlingDaysMin + STORE_CONFIG.shipping.transitDaysMin}–${STORE_CONFIG.shipping.handlingDaysMax + STORE_CONFIG.shipping.transitDaysMax} virkedager`}
                    .
                  </span>
                </p>
                <span className="shrink-0 font-bold text-[#15803d]">
                  Gratis (0 kr)
                </span>
              </div>
              <p className="mt-1 text-xs text-[#166534]">
                {hasBulky
                  ? "Stykkgods / hjemlevering med forhåndsvarsel fra transportør."
                  : "Standard levering med sporing rett til utleveringssted eller dør."}
              </p>
            </div>
          </div>

          {/* Stripe Payment Method */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-bold text-slate-900">
              3. Betalingsmåte
            </h2>
            <div className="mt-3 rounded-2xl border border-[#cde5d3] bg-[#f4fbf6] p-4">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#15803d]" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    {STORE_CONFIG.payment.methodLabel} — 0 kr gebyr
                  </p>
                  <p className="mt-1 text-slate-600">
                    Du sendes videre til Stripes krypterte betalingsside for å
                    betale{" "}
                    <strong className="text-slate-900">
                      {formatPrice(total)}
                    </strong>{" "}
                    (inkl. 25 % mva). Beskyttet med TLS/SSL og 3D Secure.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-black italic tracking-tight text-[#1a1f71] shadow-sm">
                      VISA
                    </span>
                    <span
                      className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2 shadow-sm"
                      aria-label="Mastercard"
                    >
                      <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
                      <span className="-ml-1.5 inline-block h-3.5 w-3.5 rounded-full bg-[#f79e1b]/90" />
                    </span>
                    <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-semibold tracking-tight text-slate-900 shadow-sm">
                      Apple Pay
                    </span>
                    <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-semibold tracking-tight text-slate-800 shadow-sm">
                      Google Pay
                    </span>
                    <span className="inline-flex h-7 items-center rounded bg-[#635bff] px-2.5 text-[11px] font-extrabold lowercase tracking-tight text-white shadow-sm">
                      stripe
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Consent checkbox */}
          <div className="border-t border-slate-200 pt-6">
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#15803d] focus:ring-[#15803d]"
              />
              <span>
                Jeg bekrefter at jeg har lest og aksepterer{" "}
                <Link
                  href="/terms-of-service"
                  className="font-medium text-slate-900 underline"
                >
                  Salgsbetingelser
                </Link>
                ,{" "}
                <Link
                  href="/shipping-policy"
                  className="font-medium text-slate-900 underline"
                >
                  Frakt og levering
                </Link>
                ,{" "}
                <Link
                  href="/payment-policy"
                  className="font-medium text-slate-900 underline"
                >
                  Betalingsvilkår
                </Link>{" "}
                og{" "}
                <Link
                  href="/return-policy"
                  className="font-medium text-slate-900 underline"
                >
                  Retur og angrerett
                </Link>
                .
              </span>
            </label>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? "Åpner sikker betaling…"
              : `Gå til sikker betaling (${formatPrice(total)})`}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#15803d]" />
              256-bit SSL &amp; 3D Secure
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-[#15803d]" />
              {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
            </span>
          </div>
        </form>

        {/* Order summary + Trust card */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-900">Din bestilling</h2>
            <ul className="mt-4 divide-y divide-slate-200 text-sm">
              {items.map(({ key, product, variant, quantity, lineTotal }) => (
                <li
                  key={key}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={variant.image || product.images.primary}
                      alt={product.title}
                      className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-slate-900">
                        {product.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {product.multiVariant ? `${variant.title} · ` : ""}
                        Antall: {quantity} · Art.nr. {variant.sku}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-slate-900">
                    {formatPrice(lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Delsum (inkl. mva)</dt>
                <dd className="font-medium text-slate-900">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Frakt (Norge)</dt>
                <dd className="font-medium text-[#15803d]">
                  {shippingCost === 0
                    ? "Gratis (0 kr)"
                    : formatPrice(shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Betalingsgebyr</dt>
                <dd className="font-medium text-[#15803d]">0 kr</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <dt>Totalt å betale</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs text-slate-500">
              Inkluderer {STORE_CONFIG.vatRatePercent} % norsk mva.
            </p>
          </div>

          <div className="rounded-2xl border border-[#cde5d3] bg-[#f4fbf6] p-5">
            <h2 className="text-sm font-bold text-[#14532d] sm:text-base">
              Trygg handel hos {STORE_CONFIG.brandName}
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                  </strong>{" "}
                  –{" "}
                  <Link
                    href="/return-policy"
                    className="underline underline-offset-2 hover:text-slate-950"
                  >
                    slik fungerer returer
                  </Link>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Kryptert betaling
                  </strong>{" "}
                  via Stripe – vi ser aldri kortopplysningene dine
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    Kvittering med {STORE_CONFIG.vatRatePercent} % mva.
                  </strong>{" "}
                  sendes på e-post
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
                <span>
                  <strong className="font-semibold text-slate-900">
                    2 års garanti og reklamasjonsrett
                  </strong>
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
          Laster kassen…
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
