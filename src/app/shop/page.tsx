import type { Metadata } from "next";
import {
  CATEGORIES,
  ProductCategory,
  PRODUCTS,
  VALID_CATEGORY_SET,
} from "@/data/products";
import { getLiveBrands, getLiveProducts } from "@/data/live-catalog";
import { STORE_CONFIG } from "@/config/store";
import { ShopCatalog } from "@/components/ShopCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Alle produkter",
  description: `Se alle ${PRODUCTS.length} produkter innen hvitevarer, kjøkkenmaskiner, støvsugere, inneklima og smarthus hos ${STORE_CONFIG.brandName}. Gratis levering i Norge og sikker betaling med kort, Apple Pay og Google Pay.`,
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string; brand?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category, brand } = await searchParams;
  const products = await getLiveProducts();
  const brands = await getLiveBrands(products);

  const initialCategory: ProductCategory | "all" =
    category && VALID_CATEGORY_SET.has(category)
      ? (category as ProductCategory)
      : "all";

  const matchedBrand = brand
    ? brands.find((b) => b.toLowerCase() === brand.trim().toLowerCase())
    : undefined;
  const initialBrand = matchedBrand || "all";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Katalog · {CATEGORIES.length} kategorier · Norge (NOK)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Alle produkter ({products.length})
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Hvitevarer, kjøkkenutstyr, inneklima, rengjøring og smarthus fra{" "}
          {brands.length} kjente merkevarer. Prisene inkluderer 25 % mva, gratis
          frakt i hele Norge og sikker betaling via Stripe (Visa, Mastercard,
          Apple Pay og Google Pay – 0 kr i gebyr).
        </p>
      </div>

      <div className="mt-8">
        <ShopCatalog
          products={products}
          brands={brands}
          initialCategory={initialCategory}
          initialBrand={initialBrand}
        />
      </div>
    </div>
  );
}
