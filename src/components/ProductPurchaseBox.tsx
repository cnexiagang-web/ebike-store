"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Maximize2,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { CATEGORY_LABELS, Product } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { useCart } from "@/context/CartContext";

interface ProductInteractiveViewProps {
  product: Product;
}

export function ProductInteractiveView({
  product,
}: ProductInteractiveViewProps) {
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

  const { addItem } = useCart();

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

  const handleAdd = () => {
    if (!isAvailable) return;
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
    setAdded(true);
    setTimeout(() => setAdded(false), 3500);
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
      <div className="space-y-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
            <Link
              href={`/shop?category=${product.category}`}
              className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
            <span className="text-slate-500">Merke: {product.brand}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-500">SKU: {activeVariant.sku}</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          <p className="mt-2 text-sm text-slate-600">{product.shortTagline}</p>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-bold text-slate-900">
              {formatPrice(activeVariant.price)}
            </p>
            {hasSale && activeVariant.compareAtPrice !== null && (
              <>
                <p className="text-lg font-medium text-slate-400 line-through">
                  {formatPrice(activeVariant.compareAtPrice)}
                </p>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                  Spar {formatPrice(savings)} (−{discountPct} %)
                </span>
              </>
            )}
            <span className="text-xs text-slate-500">
              Inkl. {STORE_CONFIG.vatRatePercent} % mva
            </span>
          </div>

          <p
            className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${
              isAvailable ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isAvailable ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {isAvailable
              ? "På lager – klar for utsendelse i Norge"
              : "Midlertidig utsolgt"}
          </p>
        </div>

        {/* Multi-variant color selector */}
        {product.variants.length > 1 && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {optionLabel}:{" "}
              <span className="text-slate-900">{activeVariant.title}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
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

        {/* Highlights */}
        {product.highlights.length > 0 && (
          <ul className="space-y-2 text-sm text-slate-700">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Transparent shipping & payment box (GMC required) */}
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <div className="flex items-start gap-2.5">
            <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-slate-700">
              <strong className="font-semibold text-slate-900">
                Betaling: {STORE_CONFIG.payment.methodLabel}
              </strong>{" "}
              — kryptert og trygg betaling via Stripe (0 kr i betalingsgebyr).
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-slate-700">
              <strong className="font-semibold text-slate-900">
                Gratis levering i Norge (0 kr)
              </strong>{" "}
              · {STORE_CONFIG.shipping.handlingDaysMin}–
              {STORE_CONFIG.shipping.handlingDaysMax} virkedager behandling +{" "}
              {STORE_CONFIG.shipping.transitDaysMin}–
              {STORE_CONFIG.shipping.transitDaysMax} virkedager frakt.
              {product.bulkyItem && " Sendes som stykkgods med forhåndsvarsel."}
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-slate-700">
              {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp · 2 års
              garanti og norsk reklamasjonsrett.
            </p>
          </div>
        </div>

        {/* Quantity & Add to Cart */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label htmlFor="qty" className="text-sm font-medium text-slate-700">
              Antall
            </label>
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
                className="w-12 border-x border-slate-300 py-2 text-center text-sm font-medium text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                aria-label="Øk antall"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!isAvailable}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  Lagt i handlekurv
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  {isAvailable ? "Legg i handlekurv" : "Midlertidig utsolgt"}
                </>
              )}
            </button>

            {added && (
              <Link
                href="/checkout"
                className="inline-flex items-center justify-center rounded-xl border border-slate-900 bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Gå til kassen
              </Link>
            )}
          </div>
        </div>

        {/* Bulky delivery or standard CE note */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950">
          {product.bulkyItem ? (
            <>
              <strong>Levering av store varer (stykkgods):</strong> Dette
              produktet leveres gratis til fortauskant eller avtalt
              leveringspunkt i Fastlands-Norge. Transportøren tar kontakt på
              forhånd for å avtale leveringstidspunkt.
            </>
          ) : (
            <>
              <strong>Trygg europeisk standard (CE / 230V):</strong> Alle
              elektriske produkter er tilpasset standard norsk strømnett og
              leveres med norsk reklamasjonsrett og 30 dagers åpent kjøp.
            </>
          )}
        </div>
      </div>
    </div>
  );
}
