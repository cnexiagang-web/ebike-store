"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import {
  CATEGORY_LABELS,
  Product,
  ProductCategory,
} from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

interface ShopCatalogProps {
  products: Product[];
  initialCategory?: ProductCategory | "all";
}

type SortKey = "featured" | "price-asc" | "price-desc" | "weight-asc";

const CATEGORIES: Array<{ value: ProductCategory | "all"; label: string }> = [
  { value: "all", label: "Alle modeller" },
  { value: "city", label: CATEGORY_LABELS.city },
  { value: "mountain", label: CATEGORY_LABELS.mountain },
  { value: "folding", label: CATEGORY_LABELS.folding },
  { value: "hybrid", label: CATEGORY_LABELS.hybrid },
];

export function ShopCatalog({
  products,
  initialCategory = "all",
}: ShopCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "all"
  >(initialCategory);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.shortTagline.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "weight-asc") sorted.sort((a, b) => a.weightKg - b.weightKg);
    return sorted;
  }, [products, selectedCategory, sortBy, query]);

  return (
    <div>
      {/* Controls bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrer etter kategori"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => setSelectedCategory(cat.value)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Søk modell eller farge…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600 sm:w-52"
            />
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              aria-label="Sorter produkter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none"
            >
              <option value="featured">Anbefalt</option>
              <option value="price-asc">Pris: lav til høy</option>
              <option value="price-desc">Pris: høy til lav</option>
              <option value="weight-asc">Lavest vekt</option>
            </select>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        Viser <strong className="text-slate-900">{filtered.length}</strong> av{" "}
        {products.length} el-sykler
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Ingen modeller matchet søket ditt.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setQuery("");
            }}
            className="mt-3 text-sm font-semibold text-emerald-700 underline"
          >
            Nullstill filter
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
