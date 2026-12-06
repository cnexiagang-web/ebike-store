"use client";

import { FormEvent, Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Check, Lock, RotateCcw, ShieldCheck } from "lucide-react";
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

const inputClass =
  "mt-1.5 w-full rounded-xl border border-sf-border-input bg-sf-surface px-4 py-3 text-sm text-sf-ink focus:border-sf-secondary focus:outline-none focus:ring-1 focus:ring-sf-secondary";

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = true,
  placeholder,
  autoComplete,
  inputMode,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email" | "text";
  maxLength?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-sf-ink">
        {label}
        {required ? " *" : ""}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        className={inputClass}
      />
    </div>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const { items, subtotal, shippingCost, total, isHydrated, clearCart } =
    useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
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

  useEffect(() => {
    if (isHydrated && items.length > 0 && !trackedRef.current) {
      trackedRef.current = true;
      sendEvent({ e: "co", p: "/checkout" });
    }
  }, [isHydrated, items.length]);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-sf-muted">
        Laster kassen…
      </div>
    );
  }

  if (items.length === 0 && !submitting) {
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
          acceptedTerms,
          customer: { name, email, phone, line1, line2, postalCode, city },
          items: items.map((i) => ({
            productId: i.product.id,
            variantSku: i.variant.sku,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok || !data.order) {
        throw new Error(
          data.error || "Kunne ikke fullføre bestillingen. Prøv igjen."
        );
      }

      try {
        sessionStorage.setItem(
          `cod-order-${data.order.orderId}`,
          JSON.stringify(data.order)
        );
      } catch {}
      router.push(
        `/order-confirmation?order=${encodeURIComponent(data.order.orderId)}`
      );
      clearCart();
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
          <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
            Kasse
          </h1>
          <p className="mt-1.5 text-sm text-sf-muted">
            Gratis levering i hele Fastlands-Norge · Du betaler kontant ved
            levering (0 kr gebyr).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sf-secondary-soft px-3.5 py-1.5 text-xs font-semibold text-sf-secondary">
          <span className="h-2 w-2 rounded-full bg-sf-secondary" />
          På lager · Klar for utsendelse
        </span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-sf-border bg-sf-surface p-6 shadow-sm sm:p-8 lg:col-span-2"
        >
          <div>
            <h2 className="text-lg font-bold text-sf-ink">
              1. Kontaktinformasjon
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field
                id="email"
                label="E-postadresse"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={setEmail}
                placeholder="ola@eksempel.no"
              />
              <Field
                id="phone"
                label="Mobilnummer (sjåføren ringer før levering)"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={setPhone}
                placeholder="+47 912 34 567"
              />
            </div>
          </div>

          <div className="border-t border-sf-border pt-6">
            <h2 className="text-lg font-bold text-sf-ink">
              2. Leveringsadresse (Fastlands-Norge)
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field
                  id="name"
                  label="Fullt navn"
                  autoComplete="name"
                  value={name}
                  onChange={setName}
                  placeholder="Ola Nordmann"
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  id="line1"
                  label="Gateadresse"
                  autoComplete="address-line1"
                  value={line1}
                  onChange={setLine1}
                  placeholder="Storgata 1"
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  id="line2"
                  label="Leilighet, oppgang e.l."
                  required={false}
                  autoComplete="address-line2"
                  value={line2}
                  onChange={setLine2}
                />
              </div>
              <Field
                id="postalCode"
                label="Postnummer"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={4}
                value={postalCode}
                onChange={(v) => setPostalCode(v.replace(/\D/g, ""))}
                placeholder="0150"
              />
              <Field
                id="city"
                label="Poststed"
                autoComplete="address-level2"
                value={city}
                onChange={setCity}
                placeholder="Oslo"
              />
            </div>
            <div className="mt-4 rounded-xl bg-sf-secondary-soft px-4 py-3.5 text-sm text-sf-ink">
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
                  : "Standard levering med sporing rett til døren."}
              </p>
            </div>
          </div>

          <div className="border-t border-sf-border pt-6">
            <h2 className="text-lg font-bold text-sf-ink">3. Betalingsmåte</h2>
            <div className="mt-3 rounded-2xl border-2 border-sf-secondary bg-sf-secondary-soft p-4">
              <div className="flex items-start gap-3">
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
                <div className="text-sm">
                  <p className="font-semibold text-sf-ink">
                    {STORE_CONFIG.payment.methodLabel} — 0 kr gebyr
                  </p>
                  <p className="mt-1 text-sf-muted">
                    Du betaler{" "}
                    <strong className="text-sf-ink">{formatPrice(total)}</strong>{" "}
                    (inkl. 25 % mva) kontant til sjåføren når elsykkelen
                    leveres. Ingen forhåndsbetaling og ingen kortopplysninger på
                    nett.
                  </p>
                </div>
              </div>
            </div>
          </div>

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
              ? "Sender bestilling…"
              : `Bekreft bestilling – betal ved levering (${formatPrice(total)})`}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-sf-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-sf-secondary" />
              Ingen forhåndsbetaling
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-sf-secondary" />
              {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
            </span>
          </div>
        </form>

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
                      <p className="font-medium text-sf-ink">{product.title}</p>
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
                <dt className="text-sf-muted">Oppkravsgebyr</dt>
                <dd className="font-medium text-sf-secondary">0 kr</dd>
              </div>
              <div className="flex justify-between border-t border-sf-border pt-3 text-base font-bold text-sf-ink">
                <dt>Å betale ved levering</dt>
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
                    Betal først når sykkelen er levert
                  </strong>{" "}
                  – kontant til sjåføren
                </span>
              </li>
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
                    Kvittering med {STORE_CONFIG.vatRatePercent} % mva.
                  </strong>{" "}
                  ved levering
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
