"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Maximize2, ShoppingBag, X } from "lucide-react";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ProductPurchaseBoxProps {
  product: Product;
}

export function ProductGallery({ product }: ProductPurchaseBoxProps) {
  const images =
    product.images.gallery.length > 0
      ? product.images.gallery
      : [product.images.primary];
  const [activeImage, setActiveImage] = useState(images[0]);
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-3">
        <img
          src={activeImage}
          alt={product.title}
          onClick={() => setZoomOpen(true)}
          className="h-full w-full cursor-zoom-in object-contain transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity hover:bg-slate-950"
          aria-label="Forstørr bilde"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Forstørr
        </button>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveImage(src)}
              className={`aspect-[3/2] overflow-hidden rounded-xl border bg-white p-1.5 transition-all ${
                activeImage === src
                  ? "border-emerald-600 ring-2 ring-emerald-600/25"
                  : "border-slate-200 opacity-80 hover:border-slate-300 hover:opacity-100"
              }`}
            >
              <img
                src={src}
                alt={`${product.title} – bilde ${idx + 1}`}
                className="h-full w-full object-contain"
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
          <img
            src={activeImage}
            alt={product.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] rounded-2xl bg-white object-contain p-2 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export function ProductAddToCart({ product }: ProductPurchaseBoxProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isAvailable = product.availability === "in_stock";

  const handleAdd = () => {
    if (!isAvailable) return;
    addItem(product.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 3500);
  };

  return (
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
  );
}
