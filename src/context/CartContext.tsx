"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Product,
  ProductVariant,
  resolveProductVariant,
} from "@/data/products";
import { STORE_CONFIG } from "@/config/store";
import { sendEvent } from "@/components/admin/Tracker";

export interface CartEntry {
  productId: string;
  variantSku: string;
  quantity: number;
  /** Optional snapshot so admin-created or live-repriced items render accurately in cart */
  snapshot?: {
    slug: string;
    title: string;
    brand: string;
    color: string;
    price: number;
    image: string;
    bulkyItem: boolean;
    multiVariant: boolean;
  };
}

export interface HydratedCartItem {
  key: string;
  product: Pick<
    Product,
    "id" | "slug" | "title" | "brand" | "bulkyItem" | "images"
  > & { multiVariant: boolean };
  variant: Pick<ProductVariant, "id" | "sku" | "title" | "color" | "price" | "image">;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CartContextValue {
  items: HydratedCartItem[];
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  total: number;
  isHydrated: boolean;
  addItem: (
    productId: string,
    quantity?: number,
    variantSku?: string,
    liveSnapshot?: CartEntry["snapshot"]
  ) => void;
  updateQuantity: (variantSku: string, quantity: number) => void;
  removeItem: (variantSku: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "renform_no_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<Partial<CartEntry>>;
        if (Array.isArray(parsed)) {
          const valid: CartEntry[] = [];
          for (const item of parsed) {
            if (
              typeof item.productId !== "string" ||
              typeof item.quantity !== "number" ||
              item.quantity <= 0
            ) {
              continue;
            }
            const resolved = resolveProductVariant(
              item.productId,
              typeof item.variantSku === "string" ? item.variantSku : undefined
            );
            if (resolved) {
              valid.push({
                productId: resolved.product.id,
                variantSku: resolved.variant.sku,
                quantity: Math.min(10, Math.floor(item.quantity)),
                snapshot: item.snapshot,
              });
            } else if (item.snapshot && typeof item.variantSku === "string") {
              valid.push({
                productId: item.productId,
                variantSku: item.variantSku,
                quantity: Math.min(10, Math.floor(item.quantity)),
                snapshot: item.snapshot,
              });
            }
          }
          setEntries(valid);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage write errors
    }
  }, [entries, isHydrated]);

  const addItem = (
    productId: string,
    quantity = 1,
    variantSku?: string,
    liveSnapshot?: CartEntry["snapshot"]
  ) => {
    if (quantity <= 0) return;
    const resolved = resolveProductVariant(productId, variantSku);
    if (!resolved && !liveSnapshot) return;

    const targetSku = resolved ? resolved.variant.sku : variantSku || productId;
    const targetProductId = resolved ? resolved.product.id : productId;
    const handle = liveSnapshot?.slug || resolved?.product.slug || "";

    // Track anonymous add-to-cart event for /admin overview funnel
    if (typeof window !== "undefined") {
      sendEvent({
        e: "atc",
        p: window.location.pathname,
        h: handle,
        q: quantity,
      });
    }

    setEntries((prev) => {
      const existing = prev.find((e) => e.variantSku === targetSku);
      if (existing) {
        return prev.map((e) =>
          e.variantSku === targetSku
            ? {
                ...e,
                quantity: Math.min(10, e.quantity + quantity),
                snapshot: liveSnapshot ?? e.snapshot,
              }
            : e
        );
      }
      return [
        ...prev,
        {
          productId: targetProductId,
          variantSku: targetSku,
          quantity: Math.min(10, quantity),
          snapshot: liveSnapshot,
        },
      ];
    });
  };

  const updateQuantity = (variantSku: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(variantSku);
      return;
    }
    setEntries((prev) =>
      prev.map((e) =>
        e.variantSku === variantSku
          ? { ...e, quantity: Math.min(10, quantity) }
          : e
      )
    );
  };

  const removeItem = (variantSku: string) => {
    setEntries((prev) => prev.filter((e) => e.variantSku !== variantSku));
  };

  const clearCart = () => {
    setEntries([]);
  };

  const items: HydratedCartItem[] = entries
    .map((entry): HydratedCartItem | null => {
      const resolved = resolveProductVariant(entry.productId, entry.variantSku);
      const snap = entry.snapshot;
      if (resolved) {
        const { product, variant } = resolved;
        const unitPrice = snap?.price && snap.price > 0 ? snap.price : variant.price;
        const img = snap?.image || variant.image || product.images.primary;
        return {
          key: variant.sku,
          product: {
            id: product.id,
            slug: product.slug,
            title: snap?.title || product.title,
            brand: snap?.brand || product.brand,
            bulkyItem: snap?.bulkyItem ?? product.bulkyItem,
            images: { primary: img, gallery: [img] },
            multiVariant: product.variants.length > 1,
          },
          variant: {
            id: variant.id,
            sku: variant.sku,
            title: snap?.color || variant.title,
            color: snap?.color || variant.color,
            price: unitPrice,
            image: img,
          },
          quantity: entry.quantity,
          unitPrice,
          lineTotal: unitPrice * entry.quantity,
        };
      }
      if (snap) {
        return {
          key: entry.variantSku,
          product: {
            id: entry.productId,
            slug: snap.slug,
            title: snap.title,
            brand: snap.brand,
            bulkyItem: snap.bulkyItem,
            images: { primary: snap.image, gallery: [snap.image] },
            multiVariant: snap.multiVariant,
          },
          variant: {
            id: entry.variantSku,
            sku: entry.variantSku,
            title: snap.color,
            color: snap.color,
            price: snap.price,
            image: snap.image,
          },
          quantity: entry.quantity,
          unitPrice: snap.price,
          lineTotal: snap.price * entry.quantity,
        };
      }
      return null;
    })
    .filter((item): item is HydratedCartItem => item !== null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingCost = items.length > 0 ? STORE_CONFIG.shipping.shippingRate : 0;
  const total = subtotal + shippingCost;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shippingCost,
        total,
        isHydrated,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart må brukes innenfor CartProvider");
  }
  return ctx;
}
