"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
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

function getSaleTargetMs(): { targetMs: number; label: string } {
  const now = new Date();
  const year = now.getFullYear();
  const xmasEnd = new Date(`${year}-12-24T23:59:59+01:00`).getTime();
  if (now.getTime() < xmasEnd) {
    return { targetMs: xmasEnd, label: "Julesalg ender om" };
  }
  const weekEnd = new Date(now);
  const daysUntilSunday = (7 - weekEnd.getDay()) % 7 || 7;
  weekEnd.setDate(weekEnd.getDate() + daysUntilSunday);
  weekEnd.setHours(23, 59, 59, 999);
  return { targetMs: weekEnd.getTime(), label: "Tilbudet ender om" };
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
  const [saleLabel, setSaleLabel] = useState("Julesalg ender om");
  const [countdown, setCountdown] = useState({
    days: "--",
    hours: "--",
    minutes: "--",
    seconds: "--",
  });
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

    const updateTimer = () => {
      const { targetMs, label } = getSaleTargetMs();
      setSaleLabel(label);
      const diff = Math.max(0, targetMs - Date.now());
      const totalSec = Math.floor(diff / 1000);
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      setCountdown({
        days: String(d).padStart(2, "0"),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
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
        <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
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
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-emerald-500 hover:text-emerald-700"
                aria-label="Forrige bilde"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={showNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-slate-200 bg-white/90 p-2 text-slate-700 shadow-sm backdrop-blur-sm transition hover:border-emerald-500 hover:text-emerald-700"
                aria-label="Neste bilde"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity hover:bg-slate-950"
            aria-label="Forstørr bilde"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Forstørr
            {allImages.length > 1 && (
              <span className="ml-1 text-slate-300">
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
                className={`aspect-square overflow-hidden rounded-xl border bg-white p-1.5 transition-all ${
                  activeImage === src
                    ? "border-emerald-600 ring-2 ring-emerald-600/25"
                    : "border-slate-200 opacity-80 hover:border-slate-300 hover:opacity-100"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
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
              className="max-h-[85vh] max-w-[90vw] rounded-2xl bg-white object-contain p-3 shadow-2xl"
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
              className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
            <span className="text-slate-500">Merke: {product.brand}</span>
          </div>

          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          {product.shortTagline && (
            <p className="mt-1.5 text-sm text-slate-600">
              {product.shortTagline}
            </p>
          )}

          {/* Price block */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="text-3xl font-extrabold tracking-tight text-slate-900">
              {formatPrice(activeVariant.price)}
            </p>
            {hasSale && activeVariant.compareAtPrice !== null && (
              <>
                <p className="text-lg font-medium text-slate-400 line-through">
                  {formatPrice(activeVariant.compareAtPrice)}
                </p>
                <span className="rounded-full bg-[#c8102e] px-2.5 py-0.5 text-xs font-bold text-white">
                  −{discountPct} %
                </span>
              </>
            )}
          </div>

          {hasSale && (
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Gjennomstreket: tidligere pris (laveste pris de siste 30 dagene). Du
              sparer{" "}
              <span className="font-semibold text-slate-700">
                {formatPrice(savings)}
              </span>
              .
            </p>
          )}
        </div>

        {/* Multi-variant color selector */}
        {product.variants.length > 1 && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {optionLabel}:{" "}
              <span className="text-slate-900">{activeVariant.title}</span>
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
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    {variant.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Sale Countdown Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#08301b] via-[#0c3f23] to-[#0a351e] px-4 py-3 text-white shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-[#f3e39a]">
            <Sparkles className="h-4 w-4 shrink-0 text-[#f3d16c]" />
            <span>{saleLabel}</span>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Nedtelling">
            {[
              { val: countdown.days, unit: "Dager" },
              { val: countdown.hours, unit: "Timer" },
              { val: countdown.minutes, unit: "Min" },
              { val: countdown.seconds, unit: "Sek" },
            ].map((slot) => (
              <div
                key={slot.unit}
                className="flex min-w-[44px] flex-col items-center rounded-lg bg-[#c8102e] px-2 py-1 text-white shadow-inner"
              >
                <span className="text-sm font-extrabold leading-tight tabular-nums">
                  {slot.val}
                </span>
                <span className="text-[10px] font-medium leading-tight opacity-90">
                  {slot.unit}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* VAT, free shipping & SKU line */}
        <p className="text-xs text-slate-500">
          Inkl. {STORE_CONFIG.vatRatePercent} % mva.,{" "}
          <Link
            href="/shipping-policy"
            className="font-medium text-slate-700 underline underline-offset-2 hover:text-slate-950"
          >
            gratis frakt
          </Link>
          . Art.nr. {activeVariant.sku}
        </p>

        {/* Stock status dot */}
        <p
          className={`inline-flex items-center gap-2 text-sm font-semibold ${
            isAvailable ? "text-[#15803d]" : "text-amber-700"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isAvailable ? "bg-[#16a34a]" : "bg-amber-500"
            }`}
          />
          {isAvailable ? "På lager" : "Midlertidig utsolgt"}
        </p>

        {/* Quantity pill + Crimson Add to Cart + Black pill Buy Now */}
        <div className="space-y-3 pt-1">
          <div className="flex items-stretch gap-3">
            <div className="inline-flex items-center rounded-full border border-slate-300 bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-3 text-base font-semibold text-slate-700 hover:text-slate-950"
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
                className="w-10 bg-transparent py-2 text-center text-sm font-bold text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="px-3 py-3 text-base font-semibold text-slate-700 hover:text-slate-950"
                aria-label="Øk antall"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!isAvailable}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#c8102e] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#a90d26] disabled:cursor-not-allowed disabled:bg-slate-300"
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
            className="w-full rounded-full bg-[#111111] px-6 py-4 text-center text-sm font-bold text-white shadow-sm transition-colors hover:bg-black disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Kjøp nå
          </button>
        </div>

        {/* Dynamic Delivery Estimate Banner */}
        <div className="rounded-xl bg-[#eef7f0] px-4 py-3 text-xs font-medium text-[#14532d] sm:text-sm">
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
            <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-black italic tracking-tight text-[#1a1f71] shadow-sm">
              VISA
            </span>
            {/* Mastercard */}
            <span
              className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2 shadow-sm"
              aria-label="Mastercard"
            >
              <span className="inline-block h-3.5 w-3.5 rounded-full bg-[#eb001b]" />
              <span className="-ml-1.5 inline-block h-3.5 w-3.5 rounded-full bg-[#f79e1b]/90" />
            </span>
            {/* Apple Pay */}
            <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-semibold tracking-tight text-slate-900 shadow-sm">
              Apple Pay
            </span>
            {/* Google Pay */}
            <span className="inline-flex h-7 items-center rounded border border-slate-200 bg-white px-2.5 text-[11px] font-semibold tracking-tight text-slate-800 shadow-sm">
              Google Pay
            </span>
            {/* Stripe */}
            <span className="inline-flex h-7 items-center rounded bg-[#635bff] px-2.5 text-[11px] font-extrabold lowercase tracking-tight text-white shadow-sm">
              stripe
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Betaling kryptert via Stripe · Visa, Mastercard, Apple Pay &amp;
            Google Pay (0 kr gebyr)
          </p>
        </div>

        {/* Light Green Trust Box */}
        <div className="rounded-2xl border border-[#cde5d3] bg-[#f4fbf6] p-5">
          <h2 className="text-sm font-bold text-[#14532d] sm:text-base">
            Trygg handel hos {STORE_CONFIG.brandName}
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>
                <strong className="font-semibold text-slate-900">
                  {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                </strong>{" "}
                –{" "}
                <Link
                  href="/return-policy"
                  className="underline underline-offset-2 hover:text-slate-950"
                >
                  slik fungerer returer
                </Link>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>
                <strong className="font-semibold text-slate-900">
                  Kryptert betaling
                </strong>{" "}
                via Stripe – vi ser aldri kortopplysningene dine
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>
                <strong className="font-semibold text-slate-900">
                  Kvittering med {STORE_CONFIG.vatRatePercent} % mva.
                </strong>{" "}
                sendes på e-post
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>
                <strong className="font-semibold text-slate-900">
                  2 års garanti og reklamasjonsrett
                </strong>{" "}
                etter norsk forbrukerkjøpslov
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#15803d]" />
              <span>
                <strong className="font-semibold text-slate-900">
                  Norsk kundeservice:
                </strong>{" "}
                {STORE_CONFIG.businessAddress.city},{" "}
                {STORE_CONFIG.businessAddress.country} ·{" "}
                <Link
                  href="/shipping-policy"
                  className="underline underline-offset-2 hover:text-slate-950"
                >
                  Fraktvilkår
                </Link>{" "}
                ·{" "}
                <Link
                  href="/contact"
                  className="underline underline-offset-2 hover:text-slate-950"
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
