"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal, Tag } from "lucide-react";
import { CATEGORIES, Product, ProductCategory } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

interface ShopCatalogProps {
  products: Product[];
  brands: string[];
  initialCategory?: ProductCategory | "all";
  initialBrand?: string;
  initialQuery?: string;
}

type SortKey =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "discount-desc"
  | "title-asc";

const PAGE_SIZE = 24;

export function ShopCatalog({
  products,
  brands,
  initialCategory = "all",
  initialBrand = "all",
  initialQuery = "",
}: ShopCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "all"
  >(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [query, setQuery] = useState(initialQuery);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedBrand !== "all" && p.brand !== selectedBrand) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.shortTagline.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "discount-desc")
      sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    if (sortBy === "title-asc")
      sorted.sort((a, b) => a.title.localeCompare(b.title, "nb-NO"));
    return sorted;
  }, [products, selectedCategory, selectedBrand, sortBy, query]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedBrand("all");
    setQuery("");
    setSortBy("featured");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div>
      {/* Controls bar */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Søk etter produkt, merke, SKU eller farge…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <Tag className="h-4 w-4 text-slate-400" />
              <select
                aria-label="Filtrer etter merke"
                value={selectedBrand}
                onChange={(e) => {
                  setSelectedBrand(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none"
              >
                <option value="all">Alle merker ({brands.length})</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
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
                <option value="discount-desc">Størst rabatt</option>
                <option value="title-asc">Navn: A–Å</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div
          className="flex flex-wrap gap-2 border-t border-slate-200/70 pt-3.5"
          role="group"
          aria-label="Filtrer etter kategori"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setVisibleCount(PAGE_SIZE);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              selectedCategory === "all"
                ? "bg-emerald-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
            }`}
          >
            <span>Alle</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-xs ${
                selectedCategory === "all"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {counts.all}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = counts[cat.id] ?? 0;
            if (count === 0) return null;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
                }`}
              >
                <span>{cat.label}</span>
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
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <p>
          Viser <strong className="text-slate-900">{visible.length}</strong> av{" "}
          <strong className="text-slate-900">{filtered.length}</strong>{" "}
          produkter
          {filtered.length !== products.length
            ? ` (filtrert fra ${products.length})`
            : ""}
        </p>
        {(selectedCategory !== "all" ||
          selectedBrand !== "all" ||
          query.trim() !== "") && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-emerald-700 underline hover:text-emerald-800"
          >
            Nullstill alle filtre
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Ingen produkter matchet søket eller valgte filtre.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 text-sm font-semibold text-emerald-700 underline"
          >
            Nullstill filter
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {remaining > 0 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                Last inn {Math.min(PAGE_SIZE, remaining)} flere produkter
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-900"
              >
                Vis alle {filtered.length}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
