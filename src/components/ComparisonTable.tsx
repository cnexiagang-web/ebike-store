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

  const visibleProducts = expanded ? products : products.slice(0, 10);

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Modell</th>
              <th className="px-5 py-3.5">Kategori</th>
              <th className="px-5 py-3.5">Batteri</th>
              <th className="px-5 py-3.5">Rekkevidde</th>
              <th className="px-5 py-3.5">Vekt</th>
              <th className="px-5 py-3.5">Pris (inkl. mva)</th>
              <th className="px-5 py-3.5 text-right">Handling</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {visibleProducts.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">
                  <Link
                    href={`/products/${p.slug}`}
                    className="flex items-center gap-3 hover:text-emerald-700"
                  >
                    <img
                      src={p.images.primary}
                      alt={p.title}
                      className="h-10 w-14 rounded-md border border-slate-100 bg-white object-contain p-0.5"
                      loading="lazy"
                    />
                    <span>{p.title.replace("E-Bike ", "")}</span>
                  </Link>
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  {CATEGORY_LABELS[p.category]}
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  {p.specs.battery.split("(")[0].trim()}
                </td>
                <td className="px-5 py-3.5 font-medium text-emerald-700">
                  {p.specs.range.split(" ")[0]} km
                </td>
                <td className="px-5 py-3.5 text-slate-600">{p.weightKg} kg</td>
                <td className="px-5 py-3.5 font-bold text-slate-900">
                  {formatPrice(p.price)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <Link
                    href={`/products/${p.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    Se sykkel
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {products.length > 10 && (
        <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 text-center">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:border-emerald-600 hover:text-emerald-700"
          >
            {expanded ? (
              <>
                Vis færre modeller
                <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Vis alle {products.length} modeller i tabellen
                <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
