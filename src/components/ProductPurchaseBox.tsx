"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from "lucide-react";
import { CATEGORY_LABELS, Product } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { useCart } from "@/context/CartContext";

interface ProductInteractiveViewProps {
  product: Product;
}

function addBusinessDays(startDate: Date, businessDays: number): Date {
  const d = new Date(startDate);
  let added = 0;
  while (added < businessDays) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added++;
  }
  return d;
}

function formatNoShortDate(d: Date): string {
  const weekdays = ["søn.", "man.", "tir.", "ons.", "tor.", "fre.", "lør."];
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${weekdays[d.getDay()]} ${dd}.${mm}.`;
}

export function ProductInteractiveView({
  product,
}: ProductInteractiveViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const variantParam = searchParams.get("variant");

  const initialVariantIdx = variantParam
    ? Math.max(
        0,
        product.variants.findIndex(
          (v) => v.sku.toLowerCase() === variantParam.toLowerCase()
        )
      )
    : 0;

  const [selectedIdx, setSelectedIdx] = useState(initialVariantIdx);
  const activeVariant = product.variants[selectedIdx] ?? product.variants[0];

  const allImages = Array.from(
    new Set([
      ...(activeVariant?.image ? [activeVariant.image] : []),
      ...product.images.gallery,
      product.images.primary,
    ])
  ).filter(Boolean);

  const [activeImage, setActiveImage] = useState(
    activeVariant?.image || product.images.primary
  );
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [deliveryRange, setDeliveryRange] = useState<string | null>(null);

  const { addItem } = useCart();

  useEffect(() => {
    const minDays =
      STORE_CONFIG.shipping.handlingDaysMin +
      STORE_CONFIG.shipping.transitDaysMin;
    const maxDays =
      STORE_CONFIG.shipping.handlingDaysMax +
      STORE_CONFIG.shipping.transitDaysMax;
    const now = new Date();
    const start = addBusinessDays(now, minDays);
    const end = addBusinessDays(now, maxDays);
    setDeliveryRange(`${formatNoShortDate(start)} – ${formatNoShortDate(end)}`);
  }, []);

  useEffect(() => {
    if (!variantParam) return;
    const found = product.variants.findIndex(
      (v) => v.sku.toLowerCase() === variantParam.toLowerCase()
    );
    if (found >= 0) {
      setSelectedIdx(found);
      const nextImg = product.variants[found]?.image;
      if (nextImg) setActiveImage(nextImg);
    }
  }, [variantParam, product.variants]);

  const handleSelectVariant = (idx: number) => {
    setSelectedIdx(idx);
    const chosen = product.variants[idx];
    if (chosen?.image) {
      setActiveImage(chosen.image);
    }
    if (typeof window !== "undefined" && chosen) {
      const url = new URL(window.location.href);
      url.searchParams.set("variant", chosen.sku);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const activeImageIndex = Math.max(0, allImages.indexOf(activeImage));
  const showPrev = () => {
    const prev = (activeImageIndex - 1 + allImages.length) % allImages.length;
    setActiveImage(allImages[prev]);
  };
  const showNext = () => {
    const next = (activeImageIndex + 1) % allImages.length;
    setActiveImage(allImages[next]);
  };

  const isAvailable = activeVariant.availability === "in_stock";
  const hasSale =
    activeVariant.compareAtPrice !== null &&
    activeVariant.compareAtPrice > activeVariant.price;
  const savings = hasSale
    ? (activeVariant.compareAtPrice as number) - activeVariant.price
    : 0;
  const discountPct = hasSale
    ? Math.round((savings / (activeVariant.compareAtPrice as number)) * 100)
    : 0;

  const optionLabel = product.options[0]?.name || "Farge";

  const addSelectedToCart = () => {
    addItem(product.id, quantity, activeVariant.sku, {
      slug: product.slug,
      title: product.title,
      brand: product.brand,
      color: activeVariant.color || activeVariant.title || product.color,
      price: activeVariant.price,
      image: activeVariant.image || product.images.primary,
      bulkyItem: product.bulkyItem,
      multiVariant: product.variants.length > 1,
    });
  };

  const handleAdd = () => {
    if (!isAvailable) return;
    addSelectedToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 3500);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    addSelectedToCart();
    router.push("/checkout");
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
      {/* Gallery */}
      <div className="space-y-4">
        <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sf-border bg-sf-surface p-4">
          <img
            src={activeImage}
            alt={product.title}
            onClick={() => setZoomOpen(true)}
            className="h-full w-full cursor-zoom-in object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />

          {allImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-sf-border-input bg-sf-surface/95 p-2 text-sf-ink shadow-sm backdrop-blur-sm transition hover:border-sf-accent hover:text-sf-accent-text"
                aria-label="Forrige bilde"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-sf-border-input bg-sf-surface/95 p-2 text-sf-ink shadow-sm backdrop-blur-sm transition hover:border-sf-accent hover:text-sf-accent-text"
                aria-label="Neste bilde"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-sf-primary/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity hover:bg-sf-primary"
            aria-label="Forstørr bilde"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Forstørr
            {allImages.length > 1 && (
              <span className="ml-1 text-sf-on-dark-muted">
                ({activeImageIndex + 1}/{allImages.length})
              </span>
            )}
          </button>
        </div>

        {allImages.length > 1 && (
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
            {allImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveImage(src)}
                className={`aspect-square overflow-hidden rounded-xl border bg-sf-surface p-1.5 transition-all ${
                  activeImage === src
                    ? "border-sf-secondary ring-2 ring-sf-secondary/25"
                    : "border-sf-border opacity-85 hover:border-sf-border-input hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${product.title} – bilde ${idx + 1}`}
                  className="h-full w-full object-contain"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}

        {/* Lightbox modal */}
        {zoomOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-sf-primary/90 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Bildeforstørrelse"
            onClick={() => setZoomOpen(false)}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              aria-label="Lukk forstørrelse"
            >
              <X className="h-6 w-6" />
            </button>

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
                  aria-label="Forrige bilde"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
                  aria-label="Neste bilde"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <img
              src={activeImage}
              alt={product.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] rounded-2xl bg-sf-surface object-contain p-3 shadow-2xl"
            />
          </div>
        )}
      </div>

      {/* Purchase column */}
      <div className="space-y-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <Link
              href={`/shop?category=${product.category}`}
              className="rounded-full bg-sf-secondary-soft px-3 py-1 font-semibold text-sf-secondary hover:opacity-90"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
            <span className="text-sf-muted">Merke: {product.brand}</span>
          </div>

          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-sf-ink sm:text-3xl">
            {product.title}
          </h1>

          {product.shortTagline && (
            <p className="mt-1.5 text-sm text-sf-muted">
              {product.shortTagline}
            </p>
          )}

          {/* Price block */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-extrabold tracking-tight text-sf-ink">
              {formatPrice(activeVariant.price)}
            </p>
            {hasSale && activeVariant.compareAtPrice !== null && (
              <>
                <p className="text-lg font-medium text-sf-muted line-through">
                  {formatPrice(activeVariant.compareAtPrice)}
                </p>
                <span className="rounded-full bg-sf-sale-bg px-2.5 py-0.5 text-xs font-bold text-sf-sale-text">
                  −{discountPct} %
                </span>
              </>
            )}
          </div>

          {hasSale && (
            <p className="mt-1.5 text-xs leading-relaxed text-sf-muted">
              Gjennomstreket: tidligere pris (laveste pris de siste 30 dagene). Du
              sparer{" "}
              <span className="font-semibold text-sf-ink">
                {formatPrice(savings)}
              </span>
              .
            </p>
          )}
        </div>

        {/* Multi-variant color selector */}
        {product.variants.length > 1 && (
          <div className="rounded-xl border border-sf-border bg-sf-surface p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-sf-muted">
              {optionLabel}:{" "}
              <span className="text-sf-ink">{activeVariant.title}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((variant, idx) => {
                const selected = idx === selectedIdx;
                return (
                  <button
                    key={variant.sku}
                    type="button"
                    onClick={() => handleSelectVariant(idx)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all ${
                      selected
                        ? "border-sf-secondary bg-sf-secondary-soft text-sf-secondary ring-2 ring-sf-secondary/25"
                        : "border-sf-border-input bg-sf-surface text-sf-ink hover:border-sf-primary"
                    }`}
                  >
                    {variant.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* VAT, free shipping & SKU line */}
        <p className="text-xs text-sf-muted">
          Inkl. {STORE_CONFIG.vatRatePercent} % mva.,{" "}
          <Link
            href="/shipping-policy"
            className="font-medium text-sf-ink underline underline-offset-2 hover:text-sf-accent-text"
          >
            gratis frakt
          </Link>
          . Art.nr. {activeVariant.sku}
        </p>

        {/* Stock status dot */}
        <p
          className={`inline-flex items-center gap-2 text-sm font-semibold ${
            isAvailable ? "text-sf-secondary" : "text-amber-700"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isAvailable ? "bg-sf-secondary" : "bg-amber-600"
            }`}
          />
          {isAvailable ? "På lager" : "Midlertidig utsolgt"}
        </p>

        {/* Quantity pill + Accent Add to Cart + Primary pill Buy Now */}
        <div className="space-y-3 pt-1">
          <div className="flex items-stretch gap-3">
            <div className="inline-flex items-center rounded-full border border-sf-border-input bg-sf-surface px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-3 text-base font-semibold text-sf-ink hover:text-sf-accent-text"
                aria-label="Reduser antall"
              >
                −
              </button>
              <input
                id="qty"
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) =>
                  setQuantity(
                    Math.max(1, Math.min(10, Number(e.target.value) || 1))
                  )
                }
                aria-label="Antall"
                className="w-10 bg-transparent py-2 text-center text-sm font-bold text-sf-ink focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="px-3 py-3 text-base font-semibold text-sf-ink hover:text-sf-accent-text"
                aria-label="Øk antall"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!isAvailable}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sf-accent px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-sf-accent-hover disabled:cursor-not-allowed disabled:bg-sf-border disabled:text-sf-muted"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Lagt i handlekurv
                </>
              ) : isAvailable ? (
                "Legg i handlekurv"
              ) : (
                "Midlertidig utsolgt"
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={!isAvailable}
            className="w-full rounded-full bg-sf-primary px-6 py-4 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-sf-primary-hover disabled:cursor-not-allowed disabled:bg-sf-border disabled:text-sf-muted"
          >
            Kjøp nå
          </button>
        </div>

        {/* Dynamic Delivery Estimate Banner */}
        <div className="rounded-xl bg-sf-secondary-soft px-4 py-3 text-xs font-medium text-sf-secondary sm:text-sm">
          🚚 Bestill i dag,{" "}
          <span className="font-bold">
            {deliveryRange
              ? `levert hos deg ${deliveryRange}`
              : `levert innen ${STORE_CONFIG.shipping.handlingDaysMin + STORE_CONFIG.shipping.transitDaysMin}–${STORE_CONFIG.shipping.handlingDaysMax + STORE_CONFIG.shipping.transitDaysMax} virkedager`}
            .
          </span>
          {product.bulkyItem && " (Stykkgods med forhåndsvarsel)"}
        </div>

        {/* Payment Badges Row */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* VISA */}
            <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-black italic tracking-tight text-[#1a1f71] shadow-sm">
              VISA
            </span>
            {/* Mastercard */}
            <span
              className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2 shadow-sm"
              aria-label="Mastercard"
            >
              <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
              <span className="-ml-1.5 inline-block h-3.5 w-3.5 rounded-full bg-[#f79e1b]/90" />
            </span>
            {/* Apple Pay */}
            <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-semibold tracking-tight text-sf-ink shadow-sm">
              Apple Pay
            </span>
            {/* Google Pay */}
            <span className="inline-flex h-7 items-center rounded border border-sf-border bg-sf-surface px-2.5 text-[11px] font-semibold tracking-tight text-sf-ink shadow-sm">
              Google Pay
            </span>
            {/* Stripe */}
            <span className="inline-flex h-7 items-center rounded bg-[#635bff] px-2.5 text-[11px] font-extrabold lowercase tracking-tight text-white shadow-sm">
              stripe
            </span>
          </div>
          <p className="text-xs text-sf-muted">
            Betaling kryptert via Stripe · Visa, Mastercard, Apple Pay &amp;
            Google Pay (0 kr gebyr)
          </p>
        </div>

        {/* Trust Box */}
        <div className="rounded-2xl border border-sf-secondary/20 bg-sf-secondary-soft p-5">
          <h2 className="text-sm font-bold text-sf-secondary sm:text-base">
            Trygg handel hos {STORE_CONFIG.brandName}
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-sf-ink sm:text-sm">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
              <span>
                <strong className="font-semibold text-sf-ink">
                  {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                </strong>{" "}
                –{" "}
                <Link
                  href="/return-policy"
                  className="underline underline-offset-2 hover:text-sf-accent-text"
                >
                  slik fungerer returer
                </Link>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
              <span>
                <strong className="font-semibold text-sf-ink">
                  Kryptert betaling
                </strong>{" "}
                via Stripe – vi ser aldri kortopplysningene dine
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
              <span>
                <strong className="font-semibold text-sf-ink">
                  Kvittering med {STORE_CONFIG.vatRatePercent} % mva.
                </strong>{" "}
                sendes på e-post
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
              <span>
                <strong className="font-semibold text-sf-ink">
                  2 års garanti og reklamasjonsrett
                </strong>{" "}
                etter norsk forbrukerkjøpslov
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
              <span>
                <strong className="font-semibold text-sf-ink">
                  Norsk kundeservice:
                </strong>{" "}
                {STORE_CONFIG.businessAddress.city},{" "}
                {STORE_CONFIG.businessAddress.country} ·{" "}
                <Link
                  href="/shipping-policy"
                  className="underline underline-offset-2 hover:text-sf-accent-text"
                >
                  Fraktvilkår
                </Link>{" "}
                ·{" "}
                <Link
                  href="/contact"
                  className="underline underline-offset-2 hover:text-sf-accent-text"
                >
                  Kontakt
                </Link>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
