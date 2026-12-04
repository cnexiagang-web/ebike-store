"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CreditCard,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { sendEvent } from "@/components/admin/Tracker";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const cancelled = searchParams.get("cancelled") === "1";

  const { items, subtotal, shippingCost, total, isHydrated } = useCart();

  const [email, setEmail] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trackedRef = useRef(false);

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
          className="mt-6 inline-block rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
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
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Sikker kasse
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Gratis levering i hele Fastlands-Norge. Du oppgir leveringsadresse og
        fullfører kryptert betaling på neste side via Stripe.
      </p>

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
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-2"
        >
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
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
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* Delivery summary */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              2. Levering (Fastlands-Norge)
            </h2>
            <div className="mt-3 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-sm">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {hasBulky
                      ? "Stykkgods / hjemlevering med forhåndsvarsel"
                      : "Standard levering med sporing"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Estimert leveringstid:{" "}
                    {STORE_CONFIG.shipping.handlingDaysMin +
                      STORE_CONFIG.shipping.transitDaysMin}
                    –
                    {STORE_CONFIG.shipping.handlingDaysMax +
                      STORE_CONFIG.shipping.transitDaysMax}{" "}
                    virkedager ({STORE_CONFIG.shipping.handlingDaysMin}–
                    {STORE_CONFIG.shipping.handlingDaysMax} dager behandling +{" "}
                    {STORE_CONFIG.shipping.transitDaysMin}–
                    {STORE_CONFIG.shipping.transitDaysMax} dager transport).
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-bold text-emerald-700">
                Gratis (0 kr)
              </span>
            </div>
          </div>

          {/* Stripe Payment Method */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              3. Betalingsmåte
            </h2>
            <div className="mt-3 rounded-xl border-2 border-emerald-600 bg-emerald-50/40 p-4">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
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
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STORE_CONFIG.payment.methods.map((method) => (
                      <span
                        key={method}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm"
                      >
                        {method}
                      </span>
                    ))}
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
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
              />
              <span>
                Jeg bekrefter at jeg har lest og aksepterer{" "}
                <Link
                  href="/terms-of-service"
                  className="font-medium text-emerald-700 underline"
                >
                  Salgsbetingelser
                </Link>
                ,{" "}
                <Link
                  href="/shipping-policy"
                  className="font-medium text-emerald-700 underline"
                >
                  Frakt og levering
                </Link>
                ,{" "}
                <Link
                  href="/payment-policy"
                  className="font-medium text-emerald-700 underline"
                >
                  Betalingsvilkår
                </Link>{" "}
                og{" "}
                <Link
                  href="/return-policy"
                  className="font-medium text-emerald-700 underline"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? "Åpner sikker betaling…"
              : `Gå til sikker betaling (${formatPrice(total)})`}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              256-bit SSL &amp; 3D Secure
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
              {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
            </span>
          </div>
        </form>

        {/* Order summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Din bestilling
          </h2>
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
                      Antall: {quantity} · SKU: {variant.sku}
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
              <dd className="font-medium text-emerald-700">
                {shippingCost === 0
                  ? "Gratis (0 kr)"
                  : formatPrice(shippingCost)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Betalingsgebyr</dt>
              <dd className="font-medium text-emerald-700">0 kr</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
              <dt>Totalt å betale</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-slate-500">
            Inkluderer {STORE_CONFIG.vatRatePercent} % norsk mva.
          </p>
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
