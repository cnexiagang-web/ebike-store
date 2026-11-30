"use client";

import { useEffect, useRef, useState } from "react";
import { Product } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

interface AutoRevealProductGridProps {
  products: Product[];
  resetKey?: string;
}

export function AutoRevealProductGrid({
  products,
  resetKey = "default",
}: AutoRevealProductGridProps) {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const queueRef = useRef<string[]>([]);
  const queuedSetRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<number | null>(null);

  const productSignature = `${resetKey}:${products.map((p) => p.id).join(",")}`;

  useEffect(() => {
    setRevealedIds(new Set());
    queueRef.current = [];
    queuedSetRef.current = new Set();

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setRevealedIds(new Set(products.map((p) => p.id)));
      return;
    }

    const indexMap = new Map<string, number>();
    products.forEach((p, idx) => indexMap.set(p.id, idx));

    const scheduleDrain = () => {
      if (timerRef.current !== null) return;
      if (queueRef.current.length === 0) return;

      const drainNext = () => {
        const nextId = queueRef.current.shift();
        if (nextId) {
          setRevealedIds((prev) => {
            if (prev.has(nextId)) return prev;
            const next = new Set(prev);
            next.add(nextId);
            return next;
          });
        }

        if (queueRef.current.length > 0) {
          // Crisp one-by-one reveal (140ms) during normal viewing; speeds up smoothly if scrolling quickly
          const delay = queueRef.current.length > 9 ? 65 : 140;
          timerRef.current = window.setTimeout(drainNext, delay);
        } else {
          timerRef.current = null;
        }
      };

      timerRef.current = window.setTimeout(drainNext, 90);
    };

    const enqueueIds = (ids: string[]) => {
      const fresh = ids
        .filter((id) => !queuedSetRef.current.has(id))
        .sort((a, b) => (indexMap.get(a) ?? 0) - (indexMap.get(b) ?? 0));

      if (fresh.length === 0) return;
      for (const id of fresh) {
        queuedSetRef.current.add(id);
        queueRef.current.push(id);
      }
      scheduleDrain();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: string[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-product-id");
            if (id) {
              newlyVisible.push(id);
              observer.unobserve(entry.target);
            }
          }
        }
        if (newlyVisible.length > 0) {
          enqueueIds(newlyVisible);
        }
      },
      {
        rootMargin: "80px 0px",
        threshold: 0.05,
      }
    );

    products.forEach((p) => {
      const el = cardRefs.current.get(p.id);
      if (el) observer.observe(el);
    });

    // Immediately kick off the first 6 products sequentially on page open / filter switch
    const initialBatch = products.slice(0, 6).map((p) => p.id);
    enqueueIds(initialBatch);

    return () => {
      observer.disconnect();
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      queueRef.current = [];
      queuedSetRef.current = new Set();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productSignature]);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const isRevealed = revealedIds.has(product.id);
        return (
          <div
            key={product.id}
            data-product-id={product.id}
            ref={(el) => {
              if (el) {
                cardRefs.current.set(product.id, el);
              } else {
                cardRefs.current.delete(product.id);
              }
            }}
            className={
              isRevealed
                ? "animate-product-reveal h-full"
                : "h-full translate-y-6 opacity-0"
            }
          >
            <ProductCard product={product} />
          </div>
        );
      })}
    </div>
  );
}
