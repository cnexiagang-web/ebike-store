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
    total,
    isHydrated,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-sf-muted">
        Laster handlekurv…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-12 w-12 text-sf-muted" />
        <h1 className="mt-4 text-2xl font-bold text-sf-ink">
          Handlekurven din er tom
        </h1>
        <p className="mt-2 text-sm text-sf-muted">
          Utforsk vårt utvalg av gamingbord, hjørnebord og hev/senk-bord med
          gratis frakt i hele Norge og betaling kontant ved levering.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-sf-accent px-6 py-3 text-sm font-semibold text-white hover:bg-sf-accent-hover"
        >
          Se alle produkter
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Handlekurv
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map(({ key, product, variant, quantity, unitPrice, lineTotal }) => {
            const href = product.multiVariant
              ? `/products/${product.slug}?variant=${encodeURIComponent(
                  variant.sku
                )}`
              : `/products/${product.slug}`;
            return (
              <div
                key={key}
                className="flex flex-col gap-4 rounded-2xl border border-sf-border bg-sf-surface p-5 sm:flex-row sm:items-center"
              >
                <Link
                  href={href}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-sf-border bg-sf-surface p-2"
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
                    className="text-base font-semibold text-sf-ink hover:text-sf-accent-text"
                  >
                    {product.title}
                  </Link>
                  <p className="mt-1 text-xs text-sf-muted">
                    SKU: {variant.sku} · {variant.color}
                  </p>
                  <p className="mt-2 text-sm font-medium text-sf-ink">
                    {formatPrice(unitPrice)} stk.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-lg border border-sf-border-input">
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity - 1)}
                      className="px-3 py-1.5 text-sm font-semibold text-sf-ink hover:bg-sf-surface-alt"
                      aria-label="Reduser antall"
                    >
                      −
                    </button>
                    <span className="px-3 py-1.5 text-sm font-medium text-sf-ink">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(key, quantity + 1)}
                      className="px-3 py-1.5 text-sm font-semibold text-sf-ink hover:bg-sf-surface-alt"
                      aria-label="Øk antall"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-sf-ink">
                      {formatPrice(lineTotal)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(key)}
                      className="text-sf-muted hover:text-sf-sale-text"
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
        <aside className="h-fit rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
          <h2 className="text-lg font-semibold text-sf-ink">
            Ordresammendrag
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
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
              <dt>Totalt (inkl. 25 % mva)</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 rounded-lg border border-sf-secondary/30 bg-sf-secondary-soft p-3 text-xs text-sf-ink">
            <strong>Betaling:</strong> {STORE_CONFIG.payment.methodLabel}{" "}
            – du betaler først når varen leveres. 0 kr i gebyr.
          </p>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-sf-accent px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-sf-accent-hover"
          >
            Gå til kassen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </div>
  );
}
