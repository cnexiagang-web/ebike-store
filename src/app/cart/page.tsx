"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, STORE_CONFIG } from "@/config/store";

export default function CartPage() {
  const {
    items,
    subtotal,
    shippingCost,
    codFee,
    total,
    isHydrated,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-slate-500">
        Laster handlekurv…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Handlekurven din er tom
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Utforsk vårt utvalg av hvitevarer, kjøkkenutstyr og smarthus med
          gratis frakt i hele Norge og betaling ved levering.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Se alle produkter
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Handlekurv
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map(({ key, product, variant, quantity, unitPrice, lineTotal }) => {
            const href =
              product.variants.length > 1
                ? `/products/${product.slug}?variant=${encodeURIComponent(
                    variant.sku
                  )}`
                : `/products/${product.slug}`;
            return (
              <div
                key={key}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <Link
                  href={href}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white p-2"
                >
                  <img
                    src={variant.image || product.images.primary}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </Link>

                <div className="flex-1">
                  <Link
                    href={href}
                    className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                  >
                    {product.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    SKU: {variant.sku} · {variant.color}
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-700">
                    {formatPrice(unitPrice)} stk.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity - 1)}
                      className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      aria-label="Reduser antall"
                    >
                      −
                    </button>
                    <span className="px-3 py-1.5 text-sm font-medium text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity + 1)}
                      className="px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      aria-label="Øk antall"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-slate-900">
                      {formatPrice(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(key)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label={`Fjern ${product.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Ordresammendrag
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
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
              <dt>Totalt å betale ved levering</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <strong>Betalingsmåte:</strong> {STORE_CONFIG.payment.methodLabel}.
            Du betaler ingenting på nett i dag.
          </p>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Gå til kassen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
