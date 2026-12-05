"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, STORE_CONFIG } from "@/config/store";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, subtotal, total, updateQuantity, removeItem } = useCart();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Handlekurv"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-sf-primary/50 backdrop-blur-sm"
        aria-label="Lukk handlekurv"
      />

      {/* Drawer */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-sf-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-sf-border px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-sf-accent" />
            <h2 className="text-base font-bold text-sf-ink">Handlekurv</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-sf-muted hover:bg-sf-surface-alt hover:text-sf-ink"
            aria-label="Lukk"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-sf-muted" />
              <p className="mt-3 text-sm font-semibold text-sf-ink">
                Handlekurven er tom
              </p>
              <p className="mt-1 text-xs text-sf-muted">
                Legg til et produkt for gratis levering i hele Norge.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="mt-5 rounded-lg bg-sf-accent px-4 py-2 text-xs font-semibold text-white hover:bg-sf-accent-hover"
              >
                Se alle produkter
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-sf-border">
              {items.map(({ key, product, variant, quantity, lineTotal }) => {
                const href = product.multiVariant
                  ? `/products/${product.slug}?variant=${encodeURIComponent(
                      variant.sku
                    )}`
                  : `/products/${product.slug}`;
                return (
                  <li key={key} className="flex gap-4 py-4">
                    <Link
                      href={href}
                      onClick={onClose}
                      className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-sf-border bg-sf-surface p-1"
                    >
                      <img
                        src={variant.image || product.images.primary}
                        alt={product.title}
                        className="h-full w-full object-contain"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={href}
                          onClick={onClose}
                          className="text-sm font-semibold text-sf-ink hover:text-sf-accent-text"
                        >
                          {product.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(key)}
                          className="text-sf-muted hover:text-sf-sale-text"
                          aria-label={`Fjern ${product.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-sf-muted">
                        {variant.color} · SKU: {variant.sku}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-sf-border-input text-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, quantity - 1)}
                            className="px-2 py-1 font-semibold text-sf-ink hover:bg-sf-surface-alt"
                          >
                            −
                          </button>
                          <span className="px-2.5 py-1 font-medium text-sf-ink">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, quantity + 1)}
                            className="px-2 py-1 font-semibold text-sf-ink hover:bg-sf-surface-alt"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-bold text-sf-ink">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-sf-border bg-sf-surface-alt px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-sf-muted">
                <span>Delsum (inkl. mva)</span>
                <span className="font-medium text-sf-ink">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-sf-muted">
                <span>Frakt (Norge)</span>
                <span className="font-medium text-sf-secondary">
                  Gratis (0 kr)
                </span>
              </div>
              <div className="flex justify-between border-t border-sf-border pt-2 text-base font-bold text-sf-ink">
                <span>Totalt (inkl. mva)</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <p className="mt-2.5 text-xs text-sf-muted">
              {STORE_CONFIG.payment.shortLabel} · Visa, Mastercard, Apple Pay &amp; Google Pay
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={onClose}
                className="rounded-lg border border-sf-border-input bg-sf-surface px-4 py-2.5 text-center text-sm font-semibold text-sf-ink hover:bg-sf-surface-alt"
              >
                Se kurv
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sf-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-sf-accent-hover"
              >
                Til kassen
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
