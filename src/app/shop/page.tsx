import type { Metadata } from "next";
import {
  CATEGORIES,
  getAllBrands,
  ProductCategory,
  PRODUCTS,
  VALID_CATEGORY_SET,
} from "@/data/products";
import { STORE_CONFIG } from "@/config/store";
import { ShopCatalog } from "@/components/ShopCatalog";

export const metadata: Metadata = {
  title: "Alle produkter",
  description: `Se alle ${PRODUCTS.length} produkter innen hvitevarer, kjøkkenmaskiner, støvsugere, inneklima og smarthus hos ${STORE_CONFIG.brandName}. Gratis levering i Norge og betaling ved levering (COD).`,
};

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category } = await searchParams;
  const initialCategory: ProductCategory | "all" =
    category && VALID_CATEGORY_SET.has(category)
      ? (category as ProductCategory)
      : "all";

  const brands = getAllBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Katalog · {CATEGORIES.length} kategorier · Norge (NOK)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Alle produkter ({PRODUCTS.length})
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Hvitevarer, kjøkkenutstyr, inneklima, rengjøring og smarthus fra{" "}
          {brands.length} kjente merkevarer. Prisene inkluderer 25 % mva, gratis
          frakt i hele Norge og trygg betaling ved levering (
          {STORE_CONFIG.payment.codFee} kr gebyr).
        </p>
      </div>

      <div className="mt-8">
        <ShopCatalog
          products={PRODUCTS}
          brands={brands}
          initialCategory={initialCategory}
        />
      </div>
    </div>
  );
}
