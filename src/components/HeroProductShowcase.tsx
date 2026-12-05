"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { CATEGORIES, CATEGORY_LABELS, Product } from "@/data/products";
import { formatPrice } from "@/config/store";

interface HeroProductShowcaseProps {
  products: Product[];
  totalProducts: number;
  minPrice: number;
  intervalMs?: number;
}

export function HeroProductShowcase({
  products,
  totalProducts,
  minPrice,
  intervalMs = 3600,
}: HeroProductShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = products.length;
  const activeProduct = products[activeIndex] ?? products[0];

  useEffect(() => {
    if (isPaused || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPaused, count, intervalMs]);

  if (!activeProduct) return null;

  const hasSale =
    activeProduct.compareAtPrice !== null &&
    activeProduct.compareAtPrice > activeProduct.price;

  return (
    <div
      className="overflow-hidden rounded-3xl border border-white/15 bg-sf-primary-hover/90 p-3.5 shadow-2xl backdrop-blur"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top status bar */}
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2 w-2 rounded-full bg-sf-accent-on-dark" />
          <span className="text-xs font-medium text-sf-on-dark-muted">
            Utvalgt {activeIndex + 1} av {count} ·{" "}
            <span className="text-sf-accent-on-dark">
              {CATEGORY_LABELS[activeProduct.category]}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="rounded-lg border border-white/20 bg-white/5 p-1.5 text-sf-on-dark-muted transition-colors hover:bg-white/15 hover:text-white"
            aria-label={isPaused ? "Start automatisk visning" : "Pause visning"}
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
            className="rounded-lg border border-white/20 bg-white/5 p-1.5 text-sf-on-dark-muted transition-colors hover:bg-white/15 hover:text-white"
            aria-label="Forrige produkt"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
            className="rounded-lg border border-white/20 bg-white/5 p-1.5 text-sf-on-dark-muted transition-colors hover:bg-white/15 hover:text-white"
            aria-label="Neste produkt"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated Product Showcase Card */}
      <div key={activeProduct.id} className="animate-hero-showcase">
        <Link
          href={`/products/${activeProduct.slug}`}
          className="group block overflow-hidden rounded-2xl bg-sf-surface"
        >
          <img
            src={activeProduct.images.primary}
            alt={activeProduct.title}
            className="aspect-[4/3] w-full object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="mt-3 flex items-center justify-between gap-3 px-1">
          <div className="min-w-0">
            <Link
              href={`/products/${activeProduct.slug}`}
              className="block truncate text-sm font-bold text-white transition-colors hover:text-sf-accent-on-dark sm:text-base"
            >
              {activeProduct.title}
            </Link>
            <p className="mt-0.5 truncate text-xs text-sf-on-dark-muted">
              {activeProduct.brand}
              {activeProduct.color && activeProduct.color !== "Standard"
                ? ` · ${activeProduct.color}`
                : ""}
              {hasSale && activeProduct.compareAtPrice !== null
                ? ` · Før ${formatPrice(activeProduct.compareAtPrice)}`
                : ""}
            </p>
          </div>
          <Link
            href={`/products/${activeProduct.slug}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-sf-hero-cta px-3.5 py-2 text-xs font-bold text-sf-primary transition-colors hover:bg-sf-accent-on-dark sm:text-sm"
          >
            {formatPrice(activeProduct.price)}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/15">
        {!isPaused ? (
          <div
            key={`progress-${activeProduct.id}`}
            className="animate-hero-progress h-full w-full rounded-full bg-sf-accent-on-dark"
            style={{ animationDuration: `${intervalMs}ms` }}
          />
        ) : (
          <div className="h-full w-1/3 rounded-full bg-sf-accent-on-dark/60" />
        )}
      </div>

      {/* Clickable dots */}
      <div className="mt-3 flex items-center justify-center gap-1.5">
        {products.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Vis ${item.title}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIndex
                ? "w-6 bg-sf-accent-on-dark"
                : "w-1.5 bg-white/45 hover:bg-white/75"
            }`}
          />
        ))}
      </div>

      {/* Bottom quick highlights */}
      <div className="mt-3 grid grid-cols-3 gap-2 px-0.5 pb-0.5 text-center">
        <div className="rounded-xl bg-white/5 px-2.5 py-2">
          <p className="text-[11px] text-sf-on-dark-muted">På lager</p>
          <p className="mt-0.5 text-xs font-bold text-white sm:text-sm">
            {totalProducts} produkter
          </p>
        </div>
        <div className="rounded-xl bg-white/5 px-2.5 py-2">
          <p className="text-[11px] text-sf-on-dark-muted">Utvalg</p>
          <p className="mt-0.5 text-xs font-bold text-sf-accent-on-dark sm:text-sm">
            {CATEGORIES.length} kategorier
          </p>
        </div>
        <div className="rounded-xl bg-white/5 px-2.5 py-2">
          <p className="text-[11px] text-sf-on-dark-muted">Fra pris</p>
          <p className="mt-0.5 text-xs font-bold text-white sm:text-sm">
            {formatPrice(minPrice)}
          </p>
        </div>
      </div>
    </div>
  );
}
