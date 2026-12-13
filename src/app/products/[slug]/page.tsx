import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { CATEGORY_LABELS, PRODUCTS } from "@/data/products";
import { getLiveProductBySlug, getLiveProducts } from "@/data/live-catalog";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { ProductInteractiveView } from "@/components/ProductPurchaseBox";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 300;
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getLiveProductBySlug(slug);
  if (!product) {
    return {
      title: "Produkt ikke funnet",
      robots: { index: false, follow: true },
    };
  }

  const productUrl = `${STORE_CONFIG.siteUrl}/products/${product.slug}`;
  const canonical = `/products/${product.slug}`;
  const title = product.title
    .toLowerCase()
    .includes(product.brand.toLowerCase())
    ? product.title
    : `${product.title} – ${product.brand}`;

  const rawDesc = (product.shortTagline || product.description).trim();
  const suffix = ` ${formatPrice(product.price)} inkl. mva · Gratis frakt i Norge · ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp.`;
  const combined = `${rawDesc}${rawDesc.endsWith(".") ? "" : "."}${suffix}`;
  const description =
    combined.length <= 165 ? combined : rawDesc.slice(0, 160);

  const primaryImage = product.images.primary.startsWith("http")
    ? product.images.primary
    : `${STORE_CONFIG.siteUrl}${product.images.primary}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "nb_NO",
      url: productUrl,
      siteName: STORE_CONFIG.brandName,
      title: `${title} | ${STORE_CONFIG.brandName}`,
      description,
      images: [
        {
          url: primaryImage,
          alt: product.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${STORE_CONFIG.brandName}`,
      description,
      images: [primaryImage],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const allProducts = await getLiveProducts();
  const product = allProducts.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const productUrl = `${STORE_CONFIG.siteUrl}/products/${product.slug}`;
  const toAbs = (img: string) =>
    img.startsWith("http") ? img : `${STORE_CONFIG.siteUrl}${img}`;

  const absoluteImages = [
    toAbs(product.images.primary),
    ...product.images.gallery
      .filter((img) => img !== product.images.primary)
      .slice(0, 10)
      .map(toAbs),
  ];

  // Prioritize same-category items for related products
  const sameCategory = allProducts.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const otherCategory = allProducts.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  const relatedProducts = [...sameCategory, ...otherCategory].slice(0, 3);

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: STORE_CONFIG.shipping.shippingRate.toFixed(2),
      currency: STORE_CONFIG.currency,
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: STORE_CONFIG.businessAddress.countryCode,
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: STORE_CONFIG.shipping.handlingDaysMin,
        maxValue: STORE_CONFIG.shipping.handlingDaysMax,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: STORE_CONFIG.shipping.transitDaysMin,
        maxValue: STORE_CONFIG.shipping.transitDaysMax,
        unitCode: "DAY",
      },
    },
  };

  const returnPolicy = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: STORE_CONFIG.businessAddress.countryCode,
    returnPolicyCategory:
      "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: STORE_CONFIG.returns.returnWindowDays,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees:
      STORE_CONFIG.returns.returnShippingResponsibility === "merchant"
        ? "https://schema.org/FreeReturn"
        : "https://schema.org/ReturnShippingFees",
    refundType: "https://schema.org/FullRefund",
    restockingFee: {
      "@type": "MonetaryAmount",
      value: STORE_CONFIG.returns.restockingFee.toFixed(2),
      currency: STORE_CONFIG.currency,
    },
  };

  // Server-rendered Product JSON-LD matching store.ts & feed.xml (GMC compliant)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    url: productUrl,
    sku: product.sku,
    mpn: product.mpn,
    image: absoluteImages,
    description: product.description.slice(0, 4900),
    color: product.color,
    category: product.productType,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers:
      product.variants.length > 1
        ? product.variants.map((v) => ({
            "@type": "Offer",
            sku: v.sku,
            name: `${product.title} – ${v.title}`,
            url: `${productUrl}?variant=${encodeURIComponent(v.sku)}`,
            priceCurrency: STORE_CONFIG.currency,
            price: v.price.toFixed(2),
            availability:
              v.availability === "in_stock"
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: {
              "@type": "Organization",
              name: STORE_CONFIG.legalBusinessName,
            },
            shippingDetails,
            hasMerchantReturnPolicy: returnPolicy,
          }))
        : {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: STORE_CONFIG.currency,
            price: product.price.toFixed(2),
            availability:
              product.availability === "in_stock"
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: {
              "@type": "Organization",
              name: STORE_CONFIG.legalBusinessName,
            },
            shippingDetails,
            hasMerchantReturnPolicy: returnPolicy,
          },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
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
      {
        "@type": "ListItem",
        position: 3,
        name: CATEGORY_LABELS[product.category],
        item: `${STORE_CONFIG.siteUrl}/shop?category=${encodeURIComponent(product.category)}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: product.title,
        item: productUrl,
      },
    ],
  };

  const baseSpecRows: Array<[string, string]> = [
    ["Merke", product.brand],
    ["Varenummer (SKU)", product.sku],
    ["Kategori", CATEGORY_LABELS[product.category]],
    [
      "Farge",
      product.variants.length > 1
        ? product.variants.map((v) => v.title).join(", ")
        : product.color,
    ],
    ["Tilstand", "Ny i originalemballasje"],
    [
      "Leveringstype",
      product.bulkyItem
        ? "Stykkgods / hjemlevering (0 kr i Norge)"
        : "Standard pakke med sporing (0 kr i Norge)",
    ],
    ["Reklamasjonsrett", "Inntil 5 år etter forbrukerkjøpsloven"],
  ];

  const dynamicSpecRows: Array<[string, string]> = Object.entries(
    product.specifications
  ).filter(([k, v]) => Boolean(k.trim()) && Boolean(v.trim()));

  const specRows = [...baseSpecRows, ...dynamicSpecRows];
  const paragraphs = product.description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Brødsmulesti" className="mb-6 text-xs text-sf-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-sf-ink">
              Hjem
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/shop" className="hover:text-sf-ink">
              Produkter
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link
              href={`/shop?category=${product.category}`}
              className="hover:text-sf-ink"
            >
              {CATEGORY_LABELS[product.category]}
            </Link>
          </li>
          <li>/</li>
          <li className="font-medium text-sf-ink">{product.title}</li>
        </ol>
      </nav>

      {/* Main interactive gallery + variant selector + purchase column */}
      <Suspense
        fallback={
          <div className="rounded-2xl border border-sf-border bg-sf-surface p-10 text-center text-sm text-sf-muted">
            Laster produkt…
          </div>
        }
      >
        <ProductInteractiveView product={product} />
      </Suspense>

      {/* Product description + Technical Specs */}
      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-sf-border pt-12 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <section>
            <h2 className="text-xl font-bold text-sf-ink">
              Produktbeskrivelse
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-sf-ink sm:text-base">
              {paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-sf-ink">
              Spesifikasjoner
            </h2>
            <dl className="mt-5 divide-y divide-sf-border rounded-2xl border border-sf-border bg-sf-surface">
              {specRows.map(([label, value], idx) => (
                <div
                  key={`${label}-${idx}`}
                  className="grid grid-cols-1 gap-1 px-5 py-3.5 text-sm sm:grid-cols-3"
                >
                  <dt className="font-medium text-sf-muted">{label}</dt>
                  <dd className="text-sf-ink sm:col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
            <h2 className="text-lg font-bold text-sf-ink">
              Trygg handel hos {STORE_CONFIG.brandName}
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-sf-ink">
              {[
                "Gratis frakt i hele Fastlands-Norge (0 kr)",
                "Betal kontant ved levering – ingen forhåndsbetaling (0 kr gebyr)",
                `${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og enkel retur`,
                "25 % norsk mva inkludert i prisen",
                "Helt ny vare i forseglet originalemballasje",
                "Reklamasjonsrett i inntil 5 år etter forbrukerkjøpsloven",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sf-secondary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-sf-border bg-sf-surface p-6 text-sm text-sf-muted">
            <h3 className="font-semibold text-sf-ink">
              Spørsmål om dette produktet?
            </h3>
            <p className="mt-2">
              Send oss en e-post på{" "}
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
              >
                {STORE_CONFIG.supportEmail}
              </a>
              . {STORE_CONFIG.responseSla}.
            </p>
          </div>
        </aside>
      </div>

      {/* Related Products */}
      <section className="mt-16 border-t border-sf-border pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-sf-ink">
              Flere produkter du kanskje liker
            </h2>
            <p className="mt-1 text-sm text-sf-muted">
              Samme trygge vilkår: gratis frakt i Norge og sikker betaling uten
              gebyrer.
            </p>
          </div>
          <Link
            href={`/shop?category=${product.category}`}
            className="text-sm font-semibold text-sf-accent-text hover:text-sf-accent-hover hover:underline"
          >
            Se alt i {CATEGORY_LABELS[product.category]}
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProducts.map((related) => (
            <ProductCard key={related.id} product={related} />
          ))}
        </div>
      </section>
    </div>
  );
}
