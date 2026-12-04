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
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
        aria-label="Lukk handlekurv"
      />

      {/* Drawer */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Handlekurv</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Lukk"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-900">
                Handlekurven er tom
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Legg til et produkt for gratis levering i hele Norge.
              </p>
              <Link
                href="/shop"
                onClick={onClose}
                className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Se alle produkter
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {items.map(({ key, product, variant, quantity, lineTotal }) => {
                const href =
                  product.variants.length > 1
                    ? `/products/${product.slug}?variant=${encodeURIComponent(
                        variant.sku
                      )}`
                    : `/products/${product.slug}`;
                return (
                  <li key={key} className="flex gap-4 py-4">
                    <Link
                      href={href}
                      onClick={onClose}
                      className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white p-1"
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
                          className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
                        >
                          {product.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(key)}
                          className="text-slate-400 hover:text-red-600"
                          aria-label={`Fjern ${product.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500">
                        {variant.color} · SKU: {variant.sku}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-slate-200 text-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, quantity - 1)}
                            className="px-2 py-1 font-semibold hover:bg-slate-50"
                          >
                            −
                          </button>
                          <span className="px-2.5 py-1 font-medium">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(key, quantity + 1)}
                            className="px-2 py-1 font-semibold hover:bg-slate-50"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-bold text-slate-900">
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
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Delsum (inkl. mva)</span>
                <span className="font-medium text-slate-900">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Frakt &amp; oppkrav (COD)</span>
                <span className="font-medium text-emerald-700">
                  Gratis (0 kr)
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Totalt ved levering</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <p className="mt-2.5 text-xs text-slate-500">
              {STORE_CONFIG.payment.methodLabel} · Ingen forhåndsbetaling
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-800 hover:bg-slate-100"
              >
                Se kurv
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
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
