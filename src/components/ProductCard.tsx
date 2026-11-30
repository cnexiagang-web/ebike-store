"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check, ShoppingBag } from "lucide-react";
import { CATEGORY_LABELS, Product } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = () => {
    if (product.availability !== "in_stock") return;
    addItem(product.id, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-300/80 hover:shadow-xl hover:shadow-emerald-950/10">
      {/* Clean studio product image with zero text/badge overlays (GMC compliant) */}
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[3/2] w-full overflow-hidden border-b border-slate-100 bg-white p-2"
      >
        <img
          src={product.images.primary}
          alt={product.title}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
            {CATEGORY_LABELS[product.category]}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
            <span
              className={`h-2 w-2 rounded-full ${
                product.availability === "in_stock"
                  ? "bg-emerald-500"
                  : "bg-amber-500"
              }`}
            />
            {product.availability === "in_stock" ? "På lager" : "Utsolgt"}
          </span>
        </div>

        <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-emerald-700">
          <Link href={`/products/${product.slug}`}>{product.title}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {product.shortTagline}
        </p>

        {/* Clean spec pills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
            250W
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
            {product.specs.range.split(" ")[0]} km
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
            {product.weightKg} kg
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700">
            {product.color}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between border-t border-slate-100 pt-4">
            <p className="text-xl font-bold tracking-tight text-slate-900">
              {formatPrice(product.price)}
            </p>
            <span className="text-xs text-slate-500">Inkl. 25 % mva</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Gratis frakt · {STORE_CONFIG.payment.shortLabel}
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="col-span-3 inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Se detaljer
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={product.availability !== "in_stock"}
              className={`col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                justAdded
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-800 hover:border-emerald-600 hover:text-emerald-700"
              }`}
              aria-label={`Legg ${product.title} i handlekurv`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  Lagt til
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Kjøp
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
