"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Product,
  ProductVariant,
  resolveProductVariant,
} from "@/data/products";
import { STORE_CONFIG } from "@/config/store";

export interface CartEntry {
  productId: string;
  variantSku: string;
  quantity: number;
}

export interface HydratedCartItem {
  key: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CartContextValue {
  items: HydratedCartItem[];
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  codFee: number;
  total: number;
  isHydrated: boolean;
  addItem: (productId: string, quantity?: number, variantSku?: string) => void;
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
            if (!resolved) continue;
            valid.push({
              productId: resolved.product.id,
              variantSku: resolved.variant.sku,
              quantity: Math.min(10, Math.floor(item.quantity)),
            });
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

  const addItem = (productId: string, quantity = 1, variantSku?: string) => {
    const resolved = resolveProductVariant(productId, variantSku);
    if (!resolved || quantity <= 0) return;
    const targetSku = resolved.variant.sku;
    const targetProductId = resolved.product.id;

    setEntries((prev) => {
      const existing = prev.find((e) => e.variantSku === targetSku);
      if (existing) {
        return prev.map((e) =>
          e.variantSku === targetSku
            ? { ...e, quantity: Math.min(10, e.quantity + quantity) }
            : e
        );
      }
      return [
        ...prev,
        {
          productId: targetProductId,
          variantSku: targetSku,
          quantity: Math.min(10, quantity),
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
    .map((entry) => {
      const resolved = resolveProductVariant(entry.productId, entry.variantSku);
      if (!resolved) return null;
      const { product, variant } = resolved;
      return {
        key: variant.sku,
        product,
        variant,
        quantity: entry.quantity,
        unitPrice: variant.price,
        lineTotal: variant.price * entry.quantity,
      };
    })
    .filter((item): item is HydratedCartItem => item !== null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingCost = items.length > 0 ? STORE_CONFIG.shipping.shippingRate : 0;
  const codFee = items.length > 0 ? STORE_CONFIG.payment.codFee : 0;
  const total = subtotal + shippingCost + codFee;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shippingCost,
        codFee,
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
