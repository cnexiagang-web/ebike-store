"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CATEGORY_LABELS, Product } from "@/data/products";
import { formatPrice } from "@/config/store";

interface ComparisonTableProps {
  products: Product[];
}

export function ComparisonTable({ products }: ComparisonTableProps) {
  const [expanded, setExpanded] = useState(false);

  const visibleProducts = expanded
    ? products.slice(0, 36)
    : products.slice(0, 10);

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-sf-border bg-sf-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-sf-border text-left text-sm">
          <thead className="bg-sf-surface-alt text-xs font-semibold uppercase tracking-wider text-sf-muted">
            <tr>
              <th className="px-5 py-3.5">Produkt</th>
              <th className="px-5 py-3.5">Merke</th>
              <th className="px-5 py-3.5">Kategori</th>
              <th className="px-5 py-3.5">Levering</th>
              <th className="px-5 py-3.5">Førpris</th>
              <th className="px-5 py-3.5">Pris (inkl. mva)</th>
              <th className="px-5 py-3.5 text-right">Handling</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sf-border">
            {visibleProducts.map((p) => (
              <tr key={p.id} className="hover:bg-sf-surface-alt">
                <td className="px-5 py-3.5 font-semibold text-sf-ink">
                  <Link
                    href={`/products/${p.slug}`}
                    className="flex items-center gap-3 hover:text-sf-accent-text"
                  >
                    <img
                      src={p.images.primary}
                      alt={p.title}
                      className="h-10 w-12 shrink-0 rounded-md border border-sf-border bg-sf-surface object-contain p-0.5"
                      loading="lazy"
                    />
                    <span className="line-clamp-1 max-w-xs">{p.title}</span>
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-sf-muted">{p.brand}</td>
                <td className="px-5 py-3.5 text-sf-muted">
                  {CATEGORY_LABELS[p.category]}
                </td>
                <td className="px-5 py-3.5 text-xs text-sf-muted">
                  {p.bulkyItem ? "Gratis stykkgods" : "Gratis pakke"}
                </td>
                <td className="px-5 py-3.5 text-sf-muted line-through">
                  {p.compareAtPrice ? formatPrice(p.compareAtPrice) : "—"}
                </td>
                <td className="px-5 py-3.5 font-bold text-sf-accent-text">
                  {formatPrice(p.price)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link
                    href={`/products/${p.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-sf-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sf-primary-hover"
                  >
                    Se produkt
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {products.length > 10 && (
        <div className="flex flex-wrap items-center justify-center gap-3 border-t border-sf-border bg-sf-surface-alt px-5 py-3.5 text-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sf-border-input bg-sf-surface px-4 py-2 text-xs font-semibold text-sf-ink shadow-sm transition-colors hover:border-sf-accent hover:text-sf-accent-text"
          >
            {expanded ? (
              <>
                Vis færre produkter
                <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Vis flere utvalgte ({Math.min(36, products.length)})
                <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
          <Link
            href="/shop"
            className="text-xs font-semibold text-sf-accent-text underline hover:text-sf-accent-hover"
          >
            Se alle {products.length} i katalogen
          </Link>
        </div>
      )}
    </div>
  );
}
