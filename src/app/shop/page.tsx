import type { Metadata } from "next";
import {
  CATEGORIES,
  ProductCategory,
  VALID_CATEGORY_SET,
} from "@/data/products";
import { getLiveBrands, getLiveProducts } from "@/data/live-catalog";
import { STORE_CONFIG } from "@/config/store";
import { ShopCatalog } from "@/components/ShopCatalog";

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{ category?: string; brand?: string; q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const { category, brand, q } = await searchParams;
  const products = await getLiveProducts();
  const brands = await getLiveBrands(products);

  const validCategory =
    category && VALID_CATEGORY_SET.has(category)
      ? (category as ProductCategory)
      : undefined;
  const catMeta = validCategory
    ? CATEGORIES.find((c) => c.id === validCategory)
    : undefined;

  const matchedBrand = brand
    ? brands.find((b) => b.toLowerCase() === brand.trim().toLowerCase())
    : undefined;

  const trimmedQ = q?.trim() || "";

  if (trimmedQ) {
    return {
      title: `Søk: "${trimmedQ}"`,
      description: `Søkeresultater for "${trimmedQ}" hos ${STORE_CONFIG.brandName}. Gratis levering i hele Norge og 30 dagers åpent kjøp.`,
      alternates: { canonical: "/shop" },
      robots: { index: false, follow: true },
    };
  }

  if (catMeta) {
    const count = products.filter((p) => p.category === catMeta.id).length;
    const title = `${catMeta.label} (${count}) – Gratis frakt i Norge`;
    const description = `${catMeta.subtitle}. Kjøp ${catMeta.label.toLowerCase()} hos ${STORE_CONFIG.brandName} med gratis levering i Norge, 25 % mva og ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp.`;
    const canonical = `/shop?category=${encodeURIComponent(catMeta.id)}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        type: "website",
        locale: "nb_NO",
        url: `${STORE_CONFIG.siteUrl}${canonical}`,
        siteName: STORE_CONFIG.brandName,
        title: `${title} | ${STORE_CONFIG.brandName}`,
        description,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | ${STORE_CONFIG.brandName}`,
        description,
      },
    };
  }

  if (matchedBrand) {
    const count = products.filter((p) => p.brand === matchedBrand).length;
    const title = `${matchedBrand} (${count}) – Produkter med gratis frakt`;
    const description = `Utforsk ${count} originale produkter fra ${matchedBrand} hos ${STORE_CONFIG.brandName}. Gratis frakt i hele Norge og sikker betaling med kort, Apple Pay og Google Pay.`;
    const canonical = `/shop?brand=${encodeURIComponent(matchedBrand)}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        type: "website",
        locale: "nb_NO",
        url: `${STORE_CONFIG.siteUrl}${canonical}`,
        siteName: STORE_CONFIG.brandName,
        title: `${title} | ${STORE_CONFIG.brandName}`,
        description,
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | ${STORE_CONFIG.brandName}`,
        description,
      },
    };
  }

  const title = `Alle produkter (${products.length})`;
  const description = `Se alle ${products.length} produkter innen hvitevarer, kjøkkenmaskiner, støvsugere, inneklima og smarthus hos ${STORE_CONFIG.brandName}. Gratis levering i Norge og sikker betaling med kort, Apple Pay og Google Pay.`;
  return {
    title,
    description,
    alternates: { canonical: "/shop" },
    openGraph: {
      type: "website",
      locale: "nb_NO",
      url: `${STORE_CONFIG.siteUrl}/shop`,
      siteName: STORE_CONFIG.brandName,
      title: `${title} | ${STORE_CONFIG.brandName}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${STORE_CONFIG.brandName}`,
      description,
    },
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category, brand, q } = await searchParams;
  const products = await getLiveProducts();
  const brands = await getLiveBrands(products);

  const initialCategory: ProductCategory | "all" =
    category && VALID_CATEGORY_SET.has(category)
      ? (category as ProductCategory)
      : "all";
  const catMeta =
    initialCategory !== "all"
      ? CATEGORIES.find((c) => c.id === initialCategory)
      : undefined;

  const matchedBrand = brand
    ? brands.find((b) => b.toLowerCase() === brand.trim().toLowerCase())
    : undefined;
  const initialBrand = matchedBrand || "all";
  const initialQuery = q?.trim() || "";

  const scopedProducts = products.filter((p) => {
    if (initialCategory !== "all" && p.category !== initialCategory) {
      return false;
    }
    if (initialBrand !== "all" && p.brand !== initialBrand) {
      return false;
    }
    return true;
  });

  const headingTitle = catMeta
    ? `${catMeta.label} (${scopedProducts.length})`
    : matchedBrand
    ? `${matchedBrand} (${scopedProducts.length})`
    : `Alle produkter (${products.length})`;

  const breadcrumbItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Hjem",
      item: STORE_CONFIG.siteUrl,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Produkter",
      item: `${STORE_CONFIG.siteUrl}/shop`,
    },
  ];
  if (catMeta) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: catMeta.label,
      item: `${STORE_CONFIG.siteUrl}/shop?category=${encodeURIComponent(catMeta.id)}`,
    });
  } else if (matchedBrand) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: matchedBrand,
      item: `${STORE_CONFIG.siteUrl}/shop?brand=${encodeURIComponent(matchedBrand)}`,
    });
  }

  const shopJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: headingTitle,
        url: catMeta
          ? `${STORE_CONFIG.siteUrl}/shop?category=${encodeURIComponent(catMeta.id)}`
          : matchedBrand
          ? `${STORE_CONFIG.siteUrl}/shop?brand=${encodeURIComponent(matchedBrand)}`
          : `${STORE_CONFIG.siteUrl}/shop`,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: scopedProducts.length,
          itemListElement: scopedProducts.slice(0, 24).map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${STORE_CONFIG.siteUrl}/products/${p.slug}`,
            name: p.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(shopJsonLd) }}
      />
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Katalog · {CATEGORIES.length} kategorier · Norge (NOK)
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {headingTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {catMeta
            ? `${catMeta.subtitle}. `
            : matchedBrand
            ? `Originale produkter fra ${matchedBrand}. `
            : `Hvitevarer, kjøkkenutstyr, inneklima, rengjøring og smarthus fra ${brands.length} kjente merkevarer. `}
          Prisene inkluderer 25 % mva, gratis frakt i hele Norge og sikker
          betaling via Stripe (Visa, Mastercard, Apple Pay og Google Pay – 0 kr i
          gebyr).
        </p>
      </div>

      <div className="mt-8">
        <ShopCatalog
          products={products}
          brands={brands}
          initialCategory={initialCategory}
          initialBrand={initialBrand}
          initialQuery={initialQuery}
        />
      </div>
    </div>
  );
}
