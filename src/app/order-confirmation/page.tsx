"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Mail, Truck } from "lucide-react";
import { formatPrice, STORE_CONFIG } from "@/config/store";

interface StoredOrder {
  orderId: string;
  createdAt: string;
  paymentMethod: string;
  customer: {
    fullName: string;
    email: string;
    street: string;
    postalCode: string;
    city: string;
    country: string;
  };
  items: Array<{
    sku: string;
    title: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shippingCost: number;
  codFee: number;
  total: number;
}

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");
  const [order, setOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("renform_last_order");
      if (raw) {
        const parsed = JSON.parse(raw) as StoredOrder;
        if (!orderIdParam || parsed.orderId === orderIdParam) {
          setOrder(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [orderIdParam]);

  const displayOrderId = order?.orderId || orderIdParam;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-9 w-9 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Bestilling mottatt
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Takk for din bestilling!
            </h1>
          </div>
        </div>

        {displayOrderId && (
          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm">
            <span className="text-slate-600">Ordrenummer: </span>
            <strong className="font-mono text-base text-slate-900">
              {displayOrderId}
            </strong>
          </div>
        )}

        <div className="mt-6 space-y-3 text-sm text-slate-700">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p>
              En ordrebekreftelse er sendt til{" "}
              <strong>{order?.customer.email || "din e-postadresse"}</strong>.
              Har du spørsmål, kontakt oss på{" "}
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                className="font-medium text-emerald-700 underline"
              >
                {STORE_CONFIG.supportEmail}
              </a>
              .
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p>
              <strong>Neste steg:</strong> Vi pakker og sender bestillingen din
              innen {STORE_CONFIG.shipping.handlingDaysMin}–
              {STORE_CONFIG.shipping.handlingDaysMax} virkedager. Forventet
              leveringstid er {STORE_CONFIG.shipping.transitDaysMin}–
              {STORE_CONFIG.shipping.transitDaysMax} virkedager. Du betaler ved
              levering ({STORE_CONFIG.payment.methodLabel}).
            </p>
          </div>
        </div>

        {order && (
          <div className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="text-base font-semibold text-slate-900">
              Ordresammendrag
            </h2>
            <ul className="mt-3 divide-y divide-slate-200 text-sm">
              {order.items.map((item) => (
                <li
                  key={item.sku}
                  className="flex justify-between py-2.5 text-slate-700"
                >
                  <span>
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatPrice(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Frakt</dt>
                <dd className="text-emerald-700">
                  {order.shippingCost === 0
                    ? "Gratis (0 kr)"
                    : formatPrice(order.shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Oppkravsgebyr (COD)</dt>
                <dd className="text-emerald-700">0 kr</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <dt>Totalt å betale ved levering</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>

            <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">Leveringsadresse</p>
              <p className="mt-1">{order.customer.fullName}</p>
              <p>{order.customer.street}</p>
              <p>
                {order.customer.postalCode} {order.customer.city},{" "}
                {order.customer.country}
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/shop"
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Fortsett å handle
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-slate-500">
          Laster ordrebekreftelse…
        </div>
      }
    >
      <OrderConfirmationContent />
    </Suspense>
  );
}
