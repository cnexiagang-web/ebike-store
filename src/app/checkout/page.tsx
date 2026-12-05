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

interface StripeEmbeddedInstance {
  mount: (element: string | HTMLElement) => void;
  unmount: () => void;
  destroy: () => void;
}

type StripeConstructor = (publishableKey: string) => {
  initEmbeddedCheckout: (options: {
    fetchClientSecret: () => Promise<string>;
  }) => Promise<StripeEmbeddedInstance>;
};

let stripeScriptPromise: Promise<StripeConstructor> | null = null;

function loadStripeJs(): Promise<StripeConstructor> {
  if (typeof window !== "undefined") {
    const w = window as unknown as { Stripe?: StripeConstructor };
    if (w.Stripe) return Promise.resolve(w.Stripe);
  }
  if (stripeScriptPromise) return stripeScriptPromise;
  stripeScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/v3/";
    script.async = true;
    script.onload = () => {
      const w = window as unknown as { Stripe?: StripeConstructor };
      if (w.Stripe) {
        resolve(w.Stripe);
      } else {
        stripeScriptPromise = null;
        reject(new Error("Stripe.js ble ikke lastet inn."));
      }
    };
    script.onerror = () => {
      stripeScriptPromise = null;
      reject(new Error("Kunne ikke laste inn Stripes betalingsskjemascript."));
    };
    document.head.appendChild(script);
  });
  return stripeScriptPromise;
}

function EmbeddedStripeMount({
  clientSecret,
  publishableKey,
  onReady,
  onError,
}: {
  clientSecret: string;
  publishableKey: string;
  onReady: () => void;
  onError: (msg: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  useEffect(() => {
    let active = true;
    let instance: StripeEmbeddedInstance | null = null;

    loadStripeJs()
      .then(async (StripeFn) => {
        if (!active) return;
        const stripe = StripeFn(publishableKey);
        const checkout = await stripe.initEmbeddedCheckout({
          fetchClientSecret: async () => clientSecret,
        });
        if (!active || !containerRef.current) {
          try {
            checkout.destroy();
          } catch {}
          return;
        }
        instance = checkout;
        checkout.mount(containerRef.current);
        onReadyRef.current();
      })
      .catch((err) => {
        if (!active) return;
        onErrorRef.current(
          err instanceof Error
            ? err.message
            : "Kunne ikke åpne innebygd betaling."
        );
      });

    return () => {
      active = false;
      if (instance) {
        try {
          instance.destroy();
        } catch {}
        instance = null;
      }
    };
  }, [clientSecret, publishableKey]);

  return (
    <div
      id="stripe-embedded-checkout"
      ref={containerRef}
      className="min-h-[380px] w-full overflow-hidden rounded-xl"
    />
  );
}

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
  const [embeddedSession, setEmbeddedSession] = useState<{
    clientSecret: string;
    publishableKey: string;
  } | null>(null);
  const [embeddedLoading, setEmbeddedLoading] = useState(false);
  const [embeddedReady, setEmbeddedReady] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const trackedRef = useRef(false);

  const cartSignature = items
    .map((i) => `${i.variant.sku}:${i.quantity}`)
    .join("|");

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

  // Auto-initialize Stripe Embedded Checkout when keys are configured
  useEffect(() => {
    if (!isHydrated || !cartSignature) return;

    let active = true;
    setEmbeddedLoading(true);
    setEmbeddedReady(false);
    setEmbedError(null);
    setEmbeddedSession(null);

    const payload = {
      items: items.map((i) => ({
        productId: i.product.id,
        variantSku: i.variant.sku,
        quantity: i.quantity,
      })),
    };

    fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (res.ok && data.embedded && data.clientSecret && data.publishableKey) {
          setEmbeddedSession({
            clientSecret: data.clientSecret,
            publishableKey: data.publishableKey,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setEmbeddedLoading(false);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, cartSignature]);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-sf-muted">
        Laster kassen…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-sf-ink">
          Ingen produkter i handlekurven
        </h1>
        <p className="mt-2 text-sm text-sf-muted">
          Legg til minst ett produkt før du går til kassen.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-sf-accent px-6 py-3 text-sm font-bold text-white hover:bg-sf-accent-hover"
        >
          Tilbake til butikken
        </Link>
      </div>
    );
  }

  const handleFallbackSubmit = async (e: FormEvent, forceHosted = false) => {
    e.preventDefault();
    setError(null);

    if (!forceHosted && !acceptedTerms) {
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
          mode: forceHosted ? "hosted" : undefined,
          items: items.map((i) => ({
            productId: i.product.id,
            variantSku: i.variant.sku,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          data.error || "Kunne ikke starte sikker betaling. Prøv igjen."
        );
      }

      if (data.embedded && data.clientSecret && data.publishableKey) {
        setEmbedError(null);
        setEmbeddedReady(false);
        setEmbeddedSession({
          clientSecret: data.clientSecret,
          publishableKey: data.publishableKey,
        });
        setSubmitting(false);
        return;
      }

      if (!data.url) {
        throw new Error("Kunne ikke starte sikker betaling. Prøv igjen.");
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

  const PaymentBadges = () => (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-black italic tracking-tight text-[#1a1f71] shadow-sm">
        VISA
      </span>
      <span
        className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2 shadow-sm"
        aria-label="Mastercard"
      >
        <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
        <span className="-ml-1.5 inline-block h-3.5 w-3.5 rounded-full bg-[#f79e1b]/90" />
      </span>
      <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-semibold tracking-tight text-sf-ink shadow-sm">
        Apple Pay
      </span>
      <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-semibold tracking-tight text-sf-ink shadow-sm">
        Google Pay
      </span>
      <span className="inline-flex h-7 items-center rounded bg-[#635bff] px-2.5 text-[11px] font-extrabold lowercase tracking-tight text-white shadow-sm">
        stripe
      </span>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
            Sikker kasse
          </h1>
          <p className="mt-1.5 text-sm text-sf-muted">
            Gratis levering i hele Fastlands-Norge · Kryptert betaling via
            Stripe (0 kr gebyr).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sf-secondary-soft px-3.5 py-1.5 text-xs font-semibold text-sf-secondary">
          <span className="h-2 w-2 rounded-full bg-sf-secondary" />
          På lager · Klar for utsendelse
        </span>
      </div>

      {cancelled && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            Betalingen ble avbrutt – ingen beløp er belastet, og varene dine
            ligger fortsatt klare i handlekurven.
          </p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {embeddedSession && !embedError ? (
          <div className="space-y-6 rounded-2xl border border-sf-border bg-sf-surface p-6 shadow-sm sm:p-8 lg:col-span-2">
            {/* Delivery estimate bar */}
            <div className="rounded-xl bg-sf-secondary-soft px-4 py-3.5 text-sm text-sf-ink">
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
                <span className="shrink-0 font-bold text-sf-secondary">
                  Gratis (0 kr)
                </span>
              </div>
              <p className="mt-1 text-xs text-sf-secondary">
                {hasBulky
                  ? "Stykkgods / hjemlevering med forhåndsvarsel fra transportør."
                  : "Standard levering med sporing rett til utleveringssted eller dør."}
              </p>
            </div>

            {/* Embedded Stripe Checkout */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-sf-ink">
                    Levering og betaling
                  </h2>
                  <p className="mt-0.5 text-xs text-sf-muted">
                    Fullfør bestillingen trygt rett på denne siden — 0 kr gebyr.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sf-secondary">
                  <Lock className="h-3.5 w-3.5" />
                  Kryptert via Stripe
                </span>
              </div>

              <PaymentBadges />

              <div className="mt-5 rounded-2xl border border-sf-border bg-sf-surface-alt/40 p-2 sm:p-4">
                {!embeddedReady && (
                  <div className="py-12 text-center text-sm text-sf-muted">
                    Laster sikker betaling fra Stripe…
                  </div>
                )}
                <EmbeddedStripeMount
                  key={embeddedSession.clientSecret}
                  clientSecret={embeddedSession.clientSecret}
                  publishableKey={embeddedSession.publishableKey}
                  onReady={() => setEmbeddedReady(true)}
                  onError={(msg) => setEmbedError(msg)}
                />
              </div>
            </div>

            <p className="text-xs leading-relaxed text-sf-muted">
              Ved å fullføre betalingen bekrefter du at du har lest og
              aksepterer{" "}
              <Link
                href="/terms-of-service"
                className="font-medium text-sf-accent-text underline"
              >
                Salgsbetingelser
              </Link>
              ,{" "}
              <Link
                href="/shipping-policy"
                className="font-medium text-sf-accent-text underline"
              >
                Frakt og levering
              </Link>
              ,{" "}
              <Link
                href="/payment-policy"
                className="font-medium text-sf-accent-text underline"
              >
                Betalingsvilkår
              </Link>{" "}
              og{" "}
              <Link
                href="/return-policy"
                className="font-medium text-sf-accent-text underline"
              >
                Retur og angrerett
              </Link>
              .
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-sf-border pt-4 text-xs text-sf-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sf-secondary" />
                256-bit SSL &amp; 3D Secure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 text-sf-secondary" />
                {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
              </span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => handleFallbackSubmit(e, Boolean(embedError))}
            className="space-y-6 rounded-2xl border border-sf-border bg-sf-surface p-6 shadow-sm sm:p-8 lg:col-span-2"
          >
            {embedError && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                {embedError} Bruk knappen nedenfor for å åpne sikker betaling.
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold text-sf-ink">
                1. Kontaktinformasjon
              </h2>
              <p className="mt-1 text-xs text-sf-muted">
                Leveringsadresse og telefonnummer fylles inn trygt i Stripe
                Checkout (levering kun til Norge).
              </p>
              <div className="mt-4">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-sf-ink"
                >
                  E-postadresse for ordrebekreftelse og sporing *
                </label>
                <input
                  id="email"
                  type="email"
                  required={!embedError}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ola@eksempel.no"
                  className="mt-1.5 w-full rounded-xl border border-sf-border-input bg-sf-surface px-4 py-3 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary"
                />
              </div>
            </div>

            {/* Delivery summary */}
            <div className="border-t border-sf-border pt-6">
              <h2 className="text-lg font-bold text-sf-ink">
                2. Levering (Fastlands-Norge)
              </h2>
              <div className="mt-3 rounded-xl bg-sf-secondary-soft px-4 py-3.5 text-sm text-sf-ink">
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
                  <span className="shrink-0 font-bold text-sf-secondary">
                    Gratis (0 kr)
                  </span>
                </div>
                <p className="mt-1 text-xs text-sf-secondary">
                  {hasBulky
                    ? "Stykkgods / hjemlevering med forhåndsvarsel fra transportør."
                    : "Standard levering med sporing rett til utleveringssted eller dør."}
                </p>
              </div>
            </div>

            {/* Stripe Payment Method */}
            <div className="border-t border-sf-border pt-6">
              <h2 className="text-lg font-bold text-sf-ink">
                3. Betalingsmåte
              </h2>
              <div className="mt-3 rounded-2xl border border-sf-secondary/30 bg-sf-secondary-soft p-4">
                <div className="flex items-start gap-3">
                  <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
                  <div className="text-sm">
                    <p className="font-semibold text-sf-ink">
                      {STORE_CONFIG.payment.methodLabel} — 0 kr gebyr
                    </p>
                    <p className="mt-1 text-sf-muted">
                      {embeddedLoading
                        ? "Forbereder kryptert Stripe-betaling på denne siden…"
                        : "Kryptert betaling via Stripe for "}
                      {!embeddedLoading && (
                        <>
                          <strong className="text-sf-ink">
                            {formatPrice(total)}
                          </strong>{" "}
                          (inkl. 25 % mva). Beskyttet med TLS/SSL og 3D Secure.
                        </>
                      )}
                    </p>
                    <PaymentBadges />
                  </div>
                </div>
              </div>
            </div>

            {/* Consent checkbox */}
            <div className="border-t border-sf-border pt-6">
              <label className="flex items-start gap-3 text-sm text-sf-ink">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-sf-border-input accent-sf-secondary text-sf-secondary focus:ring-sf-secondary"
                />
                <span>
                  Jeg bekrefter at jeg har lest og aksepterer{" "}
                  <Link
                    href="/terms-of-service"
                    className="font-medium text-sf-accent-text underline"
                  >
                    Salgsbetingelser
                  </Link>
                  ,{" "}
                  <Link
                    href="/shipping-policy"
                    className="font-medium text-sf-accent-text underline"
                  >
                    Frakt og levering
                  </Link>
                  ,{" "}
                  <Link
                    href="/payment-policy"
                    className="font-medium text-sf-accent-text underline"
                  >
                    Betalingsvilkår
                  </Link>{" "}
                  og{" "}
                  <Link
                    href="/return-policy"
                    className="font-medium text-sf-accent-text underline"
                  >
                    Retur og angrerett
                  </Link>
                  .
                </span>
              </label>
            </div>

            {error && (
              <div className="rounded-lg border border-sf-sale-text/30 bg-sf-sale-bg p-3.5 text-sm text-sf-sale-text">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-sf-accent px-6 py-4 text-base font-bold text-white shadow-sm transition-colors hover:bg-sf-accent-hover disabled:cursor-not-allowed disabled:bg-sf-border disabled:text-sf-muted"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? "Åpner sikker betaling…"
                : `Gå til sikker betaling (${formatPrice(total)})`}
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-sf-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sf-secondary" />
                256-bit SSL &amp; 3D Secure
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5 text-sf-secondary" />
                {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
              </span>
            </div>
          </form>
        )}

        {/* Order summary + Trust card */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
            <h2 className="text-lg font-bold text-sf-ink">Din bestilling</h2>
            <ul className="mt-4 divide-y divide-sf-border text-sm">
              {items.map(({ key, product, variant, quantity, lineTotal }) => (
                <li
                  key={key}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={variant.image || product.images.primary}
                      alt={product.title}
                      className="h-12 w-12 shrink-0 rounded-lg border border-sf-border bg-sf-surface object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-sf-ink">
                        {product.title}
                      </p>
                      <p className="text-xs text-sf-muted">
                        {product.multiVariant ? `${variant.title} · ` : ""}
                        Antall: {quantity} · Art.nr. {variant.sku}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-sf-ink">
                    {formatPrice(lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-sf-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-sf-muted">Delsum (inkl. mva)</dt>
                <dd className="font-medium text-sf-ink">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sf-muted">Frakt (Norge)</dt>
                <dd className="font-medium text-sf-secondary">
                  {shippingCost === 0
                    ? "Gratis (0 kr)"
                    : formatPrice(shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sf-muted">Betalingsgebyr</dt>
                <dd className="font-medium text-sf-secondary">0 kr</dd>
              </div>
              <div className="flex justify-between border-t border-sf-border pt-3 text-base font-bold text-sf-ink">
                <dt>Totalt å betale</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs text-sf-muted">
              Inkluderer {STORE_CONFIG.vatRatePercent} % norsk mva.
            </p>
          </div>

          <div className="rounded-2xl border border-sf-secondary/30 bg-sf-secondary-soft p-5">
            <h2 className="text-sm font-bold text-sf-secondary sm:text-base">
              Trygg handel hos {STORE_CONFIG.brandName}
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-sf-ink sm:text-sm">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
                <span>
                  <strong className="font-semibold text-sf-ink">
                    {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                  </strong>{" "}
                  –{" "}
                  <Link
                    href="/return-policy"
                    className="underline underline-offset-2 hover:text-sf-accent-text"
                  >
                    slik fungerer returer
                  </Link>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
                <span>
                  <strong className="font-semibold text-sf-ink">
                    Kryptert betaling
                  </strong>{" "}
                  via Stripe – vi ser aldri kortopplysningene dine
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
                <span>
                  <strong className="font-semibold text-sf-ink">
                    Kvittering med {STORE_CONFIG.vatRatePercent} % mva.
                  </strong>{" "}
                  sendes på e-post
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
                <span>
                  <strong className="font-semibold text-sf-ink">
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
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-sf-muted">
          Laster kassen…
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
