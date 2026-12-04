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

  const hasSale =
    product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const hasMultipleVariants = product.variants.length > 1;

  const handleQuickAdd = () => {
    if (product.availability !== "in_stock") return;
    const v = product.variants[0];
    addItem(product.id, 1, v?.sku, {
      slug: product.slug,
      title: product.title,
      brand: product.brand,
      color: v?.color || product.color,
      price: v?.price ?? product.price,
      image: v?.image || product.images.primary,
      bulkyItem: product.bulkyItem,
      multiVariant: product.variants.length > 1,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/80 hover:shadow-xl hover:shadow-emerald-950/10">
      {/* Clean studio product image with zero text/badge overlays (GMC compliant) */}
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-white p-4"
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
          <span className="truncate rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-800">
            {CATEGORY_LABELS[product.category]}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-slate-600">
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

        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {product.brand}
        </p>

        <h3 className="mt-0.5 line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-700">
          <Link href={`/products/${product.slug}`}>{product.title}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
          {product.shortTagline}
        </p>

        {/* Clean attribute pills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
          {product.color && product.color !== "Standard" && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              {product.color}
            </span>
          )}
          {hasMultipleVariants && (
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
              {product.variants.length} farger
            </span>
          )}
          {product.bulkyItem && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
              Stykkgods
            </span>
          )}
          {hasSale && product.discountPercent > 0 && (
            <span className="rounded-md bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
              −{product.discountPercent} %
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-4">
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold tracking-tight text-slate-900">
                {formatPrice(product.price)}
              </p>
              {hasSale && product.compareAtPrice !== null && (
                <p className="text-xs font-medium text-slate-400 line-through">
                  {formatPrice(product.compareAtPrice)}
                </p>
              )}
            </div>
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
              {hasMultipleVariants ? "Velg farge" : "Se detaljer"}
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
