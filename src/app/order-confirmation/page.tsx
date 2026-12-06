"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Mail, Truck } from "lucide-react";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { useCart } from "@/context/CartContext";

interface ConfirmedOrder {
  orderId: string;
  paymentStatus: string;
  email: string;
  name: string;
  address: {
    line1?: string | null;
    line2?: string | null;
    postal_code?: string | null;
    city?: string | null;
    country?: string | null;
  } | null;
  subtotal: number;
  shippingCost: number;
  total: number;
  items: Array<{
    sku: string;
    title: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("order");
  const { clearCart } = useCart();

  const [loading, setLoading] = useState(Boolean(sessionId));
  const [order, setOrder] = useState<ConfirmedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const clearedRef = useRef(false);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    let active = true;
    Promise.resolve()
      .then(() => {
        const raw = sessionStorage.getItem(`cod-order-${sessionId}`);
        if (!raw) {
          throw new Error(
            `Bestilling #${sessionId} er mottatt. Ordrebekreftelsen er sendt på e-post.`
          );
        }
        return JSON.parse(raw) as ConfirmedOrder;
      })
      .then((confirmed) => {
        if (!active) return;
        setOrder(confirmed);
        if (!clearedRef.current) {
          clearedRef.current = true;
          clearCart();
          if (typeof window !== "undefined") {
            const w = window as typeof window & {
              gtag?: (...args: unknown[]) => void;
            };
            const sendConversion = () => {
              if (typeof w.gtag === "function") {
                w.gtag("event", "conversion", {
                  send_to: "AW-18613985113/-lGACNHZvMUdENm-66tF",
                  value: Number(confirmed.total) || 1.0,
                  currency: STORE_CONFIG.currency,
                  transaction_id: confirmed.orderId || sessionId || "",
                });
                return true;
              }
              return false;
            };
            if (!sendConversion()) {
              window.setTimeout(sendConversion, 800);
            }
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Kunne ikke laste ordrebekreftelse."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId, clearCart]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-sf-muted">
        Laster ordrebekreftelsen…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-8">
          <div className="flex items-center gap-3 text-amber-900">
            <AlertCircle className="h-7 w-7 text-amber-700" />
            <h1 className="text-xl font-bold">
              Bestilling mottatt
            </h1>
          </div>
          <p className="mt-3 text-sm text-amber-900">{error}</p>
          <p className="mt-2 text-sm text-amber-900">
            Spørsmål? Kontakt oss på{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-semibold underline"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            .
          </p>
          <div className="mt-6 flex gap-3">
            <Link
              href="/shop"
              className="rounded-lg bg-sf-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-sf-primary-hover"
            >
              Tilbake til butikken
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-sf-border bg-sf-surface p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-9 w-9 text-sf-secondary" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sf-secondary">
              Betaling ved levering
            </p>
            <h1 className="text-2xl font-bold text-sf-ink">
              Takk for din bestilling!
            </h1>
          </div>
        </div>

        {order?.orderId && (
          <div className="mt-6 rounded-xl bg-sf-surface-alt p-4 text-sm">
            <span className="text-sf-muted">Ordrenummer: </span>
            <strong className="font-mono text-base text-sf-ink">
              #{order.orderId}
            </strong>
          </div>
        )}

        <div className="mt-6 space-y-3 text-sm text-sf-ink">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
            <p>
              Ordrebekreftelse sendes til{" "}
              <strong>{order?.email || "din e-postadresse"}</strong>. Du betaler{" "}
              <strong>{order ? formatPrice(order.total) : "totalbeløpet"}</strong>{" "}
              kontant til sjåføren ved levering. Spørsmål? Kontakt{" "}
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                className="font-medium text-sf-accent-text underline"
              >
                {STORE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
            <p>
              <strong>Neste steg:</strong> Vi behandler og sender bestillingen
              din innen {STORE_CONFIG.shipping.handlingDaysMin}–
              {STORE_CONFIG.shipping.handlingDaysMax} virkedager. Forventet
              leveringstid i Norge er {STORE_CONFIG.shipping.transitDaysMin}–
              {STORE_CONFIG.shipping.transitDaysMax} virkedager.
            </p>
          </div>
        </div>

        {order && (
          <div className="mt-8 border-t border-sf-border pt-6">
            <h2 className="text-base font-semibold text-sf-ink">
              Ordresammendrag
            </h2>
            <ul className="mt-3 divide-y divide-sf-border text-sm">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.sku || item.title}-${idx}`}
                  className="flex justify-between py-2.5 text-sf-ink"
                >
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-medium text-sf-ink">
                    {formatPrice(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-sf-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-sf-muted">Frakt (Norge)</dt>
                <dd className="text-sf-secondary">
                  {order.shippingCost === 0
                    ? "Gratis (0 kr)"
                    : formatPrice(order.shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-sf-border pt-2 text-base font-bold text-sf-ink">
                <dt>Å betale ved levering (inkl. 25 % mva)</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
            {order.address && (
              <div className="mt-6 rounded-xl bg-sf-surface-alt p-4 text-sm text-sf-ink">
                <p className="font-semibold text-sf-ink">Leveringsadresse</p>
                {order.name && <p className="mt-1">{order.name}</p>}
                {order.address.line1 && <p>{order.address.line1}</p>}
                {order.address.line2 && <p>{order.address.line2}</p>}
                <p>
                  {order.address.postal_code} {order.address.city}
                  {order.address.country ? `, ${order.address.country}` : ""}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/shop"
            className="rounded-lg bg-sf-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-sf-accent-hover"
          >
            Fortsett å handle
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-sf-border-input px-5 py-2.5 text-sm font-semibold text-sf-ink hover:bg-sf-surface-alt"
          >
            Til forsiden
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-sf-muted">
          Laster ordrebekreftelse…
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
