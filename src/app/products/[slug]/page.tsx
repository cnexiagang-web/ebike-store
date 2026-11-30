import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldCheck, Truck, Wallet } from "lucide-react";
import { CATEGORY_LABELS, getProductBySlug, PRODUCTS } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import {
  ProductAddToCart,
  ProductGallery,
} from "@/components/ProductPurchaseBox";
import { ProductCard } from "@/components/ProductCard";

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
  const product = getProductBySlug(slug);
  if (!product) {
    return { title: "Produkt ikke funnet" };
  }

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: [`${STORE_CONFIG.siteUrl}${product.images.primary}`],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const productUrl = `${STORE_CONFIG.siteUrl}/products/${product.slug}`;
  const absoluteImages = [
    `${STORE_CONFIG.siteUrl}${product.images.primary}`,
    ...product.images.gallery
      .filter((img) => img !== product.images.primary)
      .map((img) => `${STORE_CONFIG.siteUrl}${img}`),
  ];

  // Prioritize same-category bikes for related models
  const sameCategory = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category
  );
  const otherCategory = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category !== product.category
  );
  const relatedProducts = [...sameCategory, ...otherCategory].slice(0, 3);

  // Server-rendered Product JSON-LD matching store.ts & products.ts (GMC compliant)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    sku: product.sku,
    mpn: product.mpn,
    ...(product.gtin ? { gtin13: product.gtin } : {}),
    image: absoluteImages,
    description: product.description,
    color: product.color,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    weight: {
      "@type": "QuantitativeValue",
      value: product.weightKg,
      unitCode: "KGM",
    },
    offers: {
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
      shippingDetails: {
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
      },
      hasMerchantReturnPolicy: {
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
        restockingFee: {
          "@type": "MonetaryAmount",
          value: STORE_CONFIG.returns.restockingFee.toFixed(2),
          currency: STORE_CONFIG.currency,
        },
      },
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Brødsmulesti" className="mb-6 text-xs text-slate-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-slate-900">
              Hjem
            </Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/shop" className="hover:text-slate-900">
              El-sykler
            </Link>
          </li>
          <li>/</li>
          <li className="font-medium text-slate-900">{product.title}</li>
        </ol>
      </nav>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ProductGallery product={product} />

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
                {CATEGORY_LABELS[product.category]}
              </span>
              <span className="text-slate-500">SKU: {product.sku}</span>
              <span
                className={
                  product.availability === "in_stock"
                    ? "text-emerald-700"
                    : "text-amber-700"
                }
              >
                {product.availability === "in_stock"
                  ? "På lager – klar for utsendelse"
                  : "Midlertidig utsolgt"}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <p className="text-3xl font-bold text-slate-900">
                {formatPrice(product.price)}
              </p>
              <span className="text-sm text-slate-500">
                Inkl. {STORE_CONFIG.vatRatePercent} % mva
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {product.description}
            </p>
          </div>

          {/* Transparent shipping & COD box (GMC required) */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <div className="flex items-start gap-2.5">
              <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-slate-700">
                <strong className="font-semibold text-slate-900">
                  Betalingsmåte: {STORE_CONFIG.payment.methodLabel}
                </strong>{" "}
                — 0 kr oppkravsgebyr. Ingen forskuddsbetaling på nett.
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
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-slate-700">
                {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp ·{" "}
                {product.specs.warranty}.
              </p>
            </div>
          </div>

          <ProductAddToCart product={product} />

          {/* Road legal compliance note */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-950">
            <strong>Veigodkjenning i Norge:</strong>{" "}
            {product.specs.roadLegalNote}
          </div>
        </div>
      </div>

      {/* Technical Specs + In the box */}
      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-slate-200 pt-12 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-slate-900">
            Tekniske spesifikasjoner
          </h2>
          <dl className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {[
              ["Merke / Modell", `${product.brand} (${product.mpn})`],
              ["Motor", product.specs.motor],
              ["Batteri", product.specs.battery],
              ["Rekkevidde", product.specs.range],
              ["Toppfart (assistanse)", product.specs.topSpeed],
              ["Bremser", product.specs.brakes],
              ["Hjulstørrelse", product.specs.wheelSize],
              ["Ladetid", product.specs.chargingTime],
              ["Vekt", `${product.weightKg} kg`],
              ["Maksimal belastning", `${product.specs.maxLoadKg} kg`],
              ["Rammestørrelse", product.frameSize],
              ["Farge", product.color],
              ["Garanti", product.specs.warranty],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-1 gap-1 px-5 py-3.5 text-sm sm:grid-cols-3"
              >
                <dt className="font-medium text-slate-500">{label}</dt>
                <dd className="text-slate-900 sm:col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Dette følger med i esken
          </h2>
          <ul className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
            {product.inTheBox.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
            <h3 className="font-semibold text-slate-900">
              Spørsmål om denne modellen?
            </h3>
            <p className="mt-2">
              Send oss en e-post på{" "}
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                className="font-medium text-emerald-700 underline"
              >
                {STORE_CONFIG.supportEmail}
              </a>
              . {STORE_CONFIG.responseSla}.
            </p>
          </div>
        </div>
      </div>

      {/* Related Models */}
      <section className="mt-16 border-t border-slate-200 pt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Andre el-sykler du kanskje liker
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Samme trygge vilkår: gratis frakt i Norge og 0 kr oppkravsgebyr.
            </p>
          </div>
          <Link
            href="/shop"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            Se alle {PRODUCTS.length} modeller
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
