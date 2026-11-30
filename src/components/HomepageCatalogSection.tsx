"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCw } from "lucide-react";
import {
  CATEGORY_LABELS,
  Product,
  ProductCategory,
} from "@/data/products";
import { AutoRevealProductGrid } from "@/components/AutoRevealProductGrid";

interface HomepageCatalogSectionProps {
  products: Product[];
}

const FILTER_TABS: Array<{ value: ProductCategory | "all"; label: string }> = [
  { value: "all", label: "Alle modeller" },
  { value: "city", label: CATEGORY_LABELS.city },
  { value: "mountain", label: CATEGORY_LABELS.mountain },
  { value: "folding", label: CATEGORY_LABELS.folding },
  { value: "fatbike", label: CATEGORY_LABELS.fatbike },
  { value: "cargo", label: CATEGORY_LABELS.cargo },
  { value: "hybrid", label: CATEGORY_LABELS.hybrid },
];

export function HomepageCatalogSection({
  products,
}: HomepageCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "all"
  >("all");
  const [replayCount, setReplayCount] = useState(0);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <section
      id="alle-modeller"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            På lager i Norge · {products.length} modeller
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Våre {products.length} el-sykler
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Alle priser inkluderer 25 % mva og gratis levering til din adresse i
            Norge.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-emerald-600 hover:text-emerald-700"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Spill av visning på nytt
          </button>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Søk &amp; sorter i katalogen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrer el-sykler etter kategori"
      >
        {FILTER_TABS.map((tab) => {
          const active = selectedCategory === tab.value;
          const count = counts[tab.value] ?? 0;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedCategory(tab.value)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                active
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <AutoRevealProductGrid
          products={filtered}
          resetKey={`${selectedCategory}-${replayCount}`}
        />
      </div>
    </section>
  );
}
