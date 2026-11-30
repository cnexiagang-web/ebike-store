import type { Metadata } from "next";
import { ProductCategory, PRODUCTS } from "@/data/products";
import { STORE_CONFIG } from "@/config/store";
import { ShopCatalog } from "@/components/ShopCatalog";

export const metadata: Metadata = {
  title: "Alle el-sykler",
  description: `Se alle ${PRODUCTS.length} godkjente 250W el-sykler fra ${STORE_CONFIG.brandName}. Gratis levering i Norge og betaling ved levering (COD).`,
};

const VALID_CATEGORIES = new Set<string>([
  "city",
  "mountain",
  "folding",
  "fatbike",
  "cargo",
  "hybrid",
]);

interface ShopPageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category } = await searchParams;
  const initialCategory: ProductCategory | "all" =
    category && VALID_CATEGORIES.has(category)
      ? (category as ProductCategory)
      : "all";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Katalog · Norge (NOK)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Alle el-sykler ({PRODUCTS.length})
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Samtlige el-sykler er godkjent for bruk på offentlig vei i Norge (250W
          / 25 km/t). Prisene inkluderer 25 % mva, gratis frakt i hele Norge og
          trygg betaling ved levering ({STORE_CONFIG.payment.codFee} kr gebyr).
        </p>
      </div>

      <div className="mt-8">
        <ShopCatalog products={PRODUCTS} initialCategory={initialCategory} />
      </div>
    </div>
  );
}
