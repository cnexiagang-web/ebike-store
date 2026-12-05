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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-sf-border bg-sf-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sf-accent hover:shadow-xl hover:shadow-black/10">
      {/* Clean studio product image with zero text/badge overlays (GMC compliant) */}
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden border-b border-sf-border bg-sf-surface p-4"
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
          <span className="truncate rounded-full bg-sf-secondary-soft px-2.5 py-0.5 font-semibold text-sf-secondary">
            {CATEGORY_LABELS[product.category]}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-sf-muted">
            <span
              className={`h-2 w-2 rounded-full ${
                product.availability === "in_stock"
                  ? "bg-sf-secondary"
                  : "bg-amber-600"
              }`}
            />
            {product.availability === "in_stock" ? "På lager" : "Utsolgt"}
          </span>
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-wider text-sf-muted">
          {product.brand}
        </p>

        <h3 className="mt-0.5 line-clamp-2 text-base font-bold leading-snug text-sf-ink transition-colors group-hover:text-sf-accent-text">
          <Link href={`/products/${product.slug}`}>{product.title}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-sf-muted">
          {product.shortTagline}
        </p>

        {/* Clean attribute pills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
          {product.color && product.color !== "Standard" && (
            <span className="rounded-md bg-sf-surface-alt px-2 py-0.5 font-medium text-sf-ink">
              {product.color}
            </span>
          )}
          {hasMultipleVariants && (
            <span className="rounded-md bg-sf-secondary-soft px-2 py-0.5 font-medium text-sf-secondary">
              {product.variants.length} farger
            </span>
          )}
          {product.bulkyItem && (
            <span className="rounded-md bg-sf-surface-alt px-2 py-0.5 font-medium text-sf-ink">
              Stykkgods
            </span>
          )}
          {hasSale && product.discountPercent > 0 && (
            <span className="rounded-md bg-sf-sale-bg px-2 py-0.5 font-semibold text-sf-sale-text">
              −{product.discountPercent} %
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-sf-border pt-4">
            <div className="flex items-baseline gap-2">
              <p className="text-xl font-bold tracking-tight text-sf-ink">
                {formatPrice(product.price)}
              </p>
              {hasSale && product.compareAtPrice !== null && (
                <p className="text-xs font-medium text-sf-muted line-through">
                  {formatPrice(product.compareAtPrice)}
                </p>
              )}
            </div>
            <span className="text-xs text-sf-muted">Inkl. 25 % mva</span>
          </div>
          <p className="mt-1 text-xs text-sf-muted">
            Gratis frakt · {STORE_CONFIG.payment.shortLabel}
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="col-span-3 inline-flex items-center justify-center gap-1 rounded-xl bg-sf-primary px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sf-primary-hover"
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
                  ? "border-sf-secondary bg-sf-secondary-soft text-sf-secondary"
                  : "border-sf-border-input bg-sf-surface text-sf-ink hover:border-sf-accent hover:text-sf-accent-text"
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
