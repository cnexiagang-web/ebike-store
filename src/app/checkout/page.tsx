"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, STORE_CONFIG } from "@/config/store";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shippingCost, codFee, total, isHydrated, clearCart } =
    useCart();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            email: email.trim(),
            street: street.trim(),
            postalCode: postalCode.trim(),
            city: city.trim(),
            country: STORE_CONFIG.businessAddress.country,
            notes: notes.trim(),
          },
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
          data.error || "Kunne ikke sende bestillingen. Prøv igjen."
        );
      }

      try {
        window.sessionStorage.setItem(
          "renform_last_order",
          JSON.stringify(data.order)
        );
      } catch {
        // Ignore sessionStorage errors
      }

      clearCart();
      router.push(
        `/order-confirmation?orderId=${encodeURIComponent(data.order.orderId)}`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Noe gikk galt. Vennligst prøv igjen."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Kasse – Betaling ved levering (COD)
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Fyll inn leveringsadresse i Norge. Ordrebekreftelse sendes umiddelbart
        til din e-postadresse.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-2"
        >
          <h2 className="text-lg font-semibold text-slate-900">
            1. Leveringsinformasjon (Norge)
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="fullName"
                className="block text-sm font-medium text-slate-700"
              >
                Fullt navn *
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ola Nordmann"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700"
              >
                E-postadresse (for ordrebekreftelse og sporing) *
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

            <div className="sm:col-span-2">
              <label
                htmlFor="street"
                className="block text-sm font-medium text-slate-700"
              >
                Gateadresse *
              </label>
              <input
                id="street"
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Storgata 12"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="postalCode"
                className="block text-sm font-medium text-slate-700"
              >
                Postnummer (4 siffer) *
              </label>
              <input
                id="postalCode"
                type="text"
                required
                pattern="\d{4}"
                maxLength={4}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="0150"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-sm font-medium text-slate-700"
              >
                Poststed *
              </label>
              <input
                id="city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Oslo"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="notes"
                className="block text-sm font-medium text-slate-700"
              >
                Leveringsbeskjed (valgfritt)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="F.eks. portkode, etasje eller ønsket leveringstidspunkt"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
            </div>
          </div>

          {/* COD Payment Method */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-900">
              2. Betalingsmåte
            </h2>
            <div className="mt-3 rounded-xl border-2 border-emerald-600 bg-emerald-50/50 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div className="text-sm">
                  <p className="font-semibold text-slate-900">
                    {STORE_CONFIG.payment.methodLabel} — 0 kr gebyr
                  </p>
                  <p className="mt-1 text-slate-600">
                    Ingen betaling belastes på nett. Du betaler nøyaktig{" "}
                    <strong className="text-slate-900">
                      {formatPrice(total)}
                    </strong>{" "}
                    i NOK når varene leveres.
                  </p>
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
                Jeg bekrefter bestillingen med betaling ved levering (COD), og
                aksepterer{" "}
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
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            <Lock className="h-4 w-4" />
            {submitting
              ? "Sender bestilling…"
              : `Fullfør bestilling (${formatPrice(total)} ved levering)`}
          </button>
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
                <div>
                  <p className="font-medium text-slate-900">{product.title}</p>
                  <p className="text-xs text-slate-500">
                    {product.variants.length > 1 ? `${variant.title} · ` : ""}
                    Antall: {quantity} · SKU: {variant.sku}
                  </p>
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
              <dt className="text-slate-600">Oppkravsgebyr (COD)</dt>
              <dd className="font-medium text-emerald-700">
                {codFee === 0 ? "0 kr" : formatPrice(codFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
              <dt>Totalt ved levering</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-600">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p>
              Forventet levering:{" "}
              {STORE_CONFIG.shipping.handlingDaysMin +
                STORE_CONFIG.shipping.transitDaysMin}
              –
              {STORE_CONFIG.shipping.handlingDaysMax +
                STORE_CONFIG.shipping.transitDaysMax}{" "}
              virkedager i Norge.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
