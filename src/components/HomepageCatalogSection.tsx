"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CATEGORIES, Product, ProductCategory } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

interface HomepageCatalogSectionProps {
  products: Product[];
}

const INITIAL_VISIBLE = 12;
const LOAD_STEP = 24;

export function HomepageCatalogSection({
  products,
}: HomepageCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | "all"
  >("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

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

  const visible = filtered.slice(0, visibleCount);
  const remaining = filtered.length - visible.length;

  const handleCategoryChange = (cat: ProductCategory | "all") => {
    setSelectedCategory(cat);
    setVisibleCount(INITIAL_VISIBLE);
  };

  return (
    <section
      id="alle-produkter"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sf-accent-text">
            På lager i Norge · {products.length} produkter
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-sf-ink sm:text-3xl">
            Utforsk hele utvalget
          </h2>
          <p className="mt-2 text-sm text-sf-muted">
            Alle priser inkluderer 25 % mva og gratis levering til din adresse i
            Norge.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-accent-text hover:text-sf-accent-hover"
        >
          Søk, filtrer &amp; sorter i katalogen
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Category Filter Pills */}
      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrer produkter etter kategori"
      >
        <button
          type="button"
          onClick={() => handleCategoryChange("all")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
            selectedCategory === "all"
              ? "bg-sf-accent text-white shadow-sm"
              : "border border-sf-border-input bg-sf-surface text-sf-ink hover:border-sf-accent hover:text-sf-accent-text"
          }`}
        >
          <span>Alle produkter</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-xs ${
              selectedCategory === "all"
                ? "bg-sf-accent-hover text-white"
                : "bg-sf-surface-alt text-sf-muted"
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
              onClick={() => handleCategoryChange(cat.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                active
                  ? "bg-sf-accent text-white shadow-sm"
                  : "border border-sf-border-input bg-sf-surface text-sf-ink hover:border-sf-accent hover:text-sf-accent-text"
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  active
                    ? "bg-sf-accent-hover text-white"
                    : "bg-sf-surface-alt text-sf-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + LOAD_STEP)}
            className="inline-flex items-center gap-2 rounded-xl border border-sf-border-input bg-sf-surface px-6 py-3 text-sm font-semibold text-sf-ink shadow-sm transition-colors hover:border-sf-accent hover:text-sf-accent-text"
          >
            Vis flere ({Math.min(LOAD_STEP, remaining)} av {remaining}{" "}
            gjenstående)
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
        <Link
          href={
            selectedCategory === "all"
              ? "/shop"
              : `/shop?category=${selectedCategory}`
          }
          className="inline-flex items-center gap-2 rounded-xl bg-sf-primary px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sf-primary-hover"
        >
          Åpne full katalog ({filtered.length})
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
