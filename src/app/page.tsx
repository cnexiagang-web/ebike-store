import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { CATEGORIES, ProductCategory } from "@/data/products";
import { getLiveBrands, getLiveProducts } from "@/data/live-catalog";
import { STORE_CONFIG } from "@/config/store";
import { HeroProductShowcase } from "@/components/HeroProductShowcase";
import { BrandMarquee } from "@/components/BrandMarquee";
import { HomepageCatalogSection } from "@/components/HomepageCatalogSection";
import { ComparisonTable } from "@/components/ComparisonTable";
import { FaqAccordion } from "@/components/FaqAccordion";

export const revalidate = 300;

const HOME_TITLE = `${STORE_CONFIG.brandName} | Hvitevarer, kjøkkenutstyr og smarthus i Norge`;
const HOME_DESCRIPTION =
  "Kjøp hvitevarer, kjøkkenmaskiner, espressomaskiner, støvsugere, airfryere, inneklima og smarthus fra 45 kjente merker. Gratis frakt i hele Norge og 30 dagers åpent kjøp.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: STORE_CONFIG.siteUrl,
    siteName: STORE_CONFIG.brandName,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

const FEATURED_CATEGORY_IDS: ProductCategory[] = [
  "kjoleskap",
  "kjokkenmaskiner",
  "smarthus",
  "stovsugere",
  "kaffe",
  "airfryere",
];

const HERO_PREFERRED_SLUGS = [
  "la-marzocco-linea-micra-siebtraegermaschine-edelstahl",
  "midea-portasplit-mobile-split-klimaanlage-ohne-bohren-mit-wifi",
  "vorwerk-thermomix-tm7-multifunktions-kuechenmaschine",
  "krups-prep-cook-xl-hp60a1-multifunktions-kuechenmaschine-mit-kochfunktion",
  "profitec-pro-400-siebtraegermaschine-edelstahl",
  "ecovacs-deebot-t30s-combo-saug-und-wischroboter-mit-integriertem-akku-handstaubs",
  "samsung-airdresser-df60r8600cg-kleidungspflegeschrank",
  "philips-series-4000i-ac4236-10-luftreiniger-mit-app-steuerung",
  "gorenje-nrk6192ac4-retro-collection-kuehl-gefrierkombination-champagner",
  "ninja-af180euwh",
];

export default async function HomePage() {
  const products = await getLiveProducts();
  const brands = await getLiveBrands(products);
  const minPrice =
    products.length > 0 ? Math.min(...products.map((p) => p.price)) : 0;

  const preferredHero = HERO_PREFERRED_SLUGS.map((slug) =>
    products.find((p) => p.slug === slug)
  ).filter((p): p is (typeof products)[number] => Boolean(p));

  const heroProducts =
    preferredHero.length >= 6 ? preferredHero : products.slice(0, 10);

  const categoryCards = FEATURED_CATEGORY_IDS.map((catId) => {
    const meta = CATEGORIES.find((c) => c.id === catId);
    const items = products.filter((p) => p.category === catId);
    const sample = items.find((p) => p.featured) ?? items[0];
    if (!meta || !sample) return null;
    return {
      category: meta.id,
      label: meta.label,
      subtitle: meta.subtitle,
      count: items.length,
      image: sample.images.primary,
    };
  }).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const extraCategories = CATEGORIES.filter(
    (c) => !FEATURED_CATEGORY_IDS.includes(c.id)
  )
    .map((c) => ({
      ...c,
      count: products.filter((p) => p.category === c.id).length,
    }))
    .filter((c) => c.count > 0);

  const featuredComparison = [
    ...products.filter((p) => p.featured),
    ...products.filter((p) => !p.featured),
  ];

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Hvilke betalingsmåter godtar dere?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Vi tilbyr sikker og kryptert nettbetaling via Stripe med Visa, Mastercard, Apple Pay og Google Pay (0 kr i betalingsgebyr). Alle betalinger er beskyttet med TLS/SSL-kryptering og 3D Secure. Vi lagrer aldri kortinformasjonen din.",
            },
          },
          {
            "@type": "Question",
            name: "Hvordan leveres hvitevarer og større produkter?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Frakt er gratis (0 kr) i hele Fastlands-Norge. Mindre produkter sendes som sporet pakke til utleveringssted eller dør. Større hvitevarer som kjøleskap, side-by-side og mobile klimaanlegg leveres gratis som stykkgods til fortauskant eller avtalt leveringspunkt. Transportøren kontakter deg på forhånd for å avtale tidspunkt.",
            },
          },
          {
            "@type": "Question",
            name: "Passer alle elektriske produkter til norsk strømnett?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Ja. Alle hvitevarer, kjøkkenmaskiner, støvsugere, klimaanlegg og elektronikk er CE-merket europeiske modeller tilpasset standard norsk 230V / 50Hz stikkontakt.",
            },
          },
          {
            "@type": "Question",
            name: "Hva skjer hvis jeg angrer eller ønsker å returnere en vare?",
            acceptedAnswer: {
              "@type": "Answer",
              text: `Du har ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp og 0 kr i returgebyr. Send oss en e-post på ${STORE_CONFIG.supportEmail} med ordrenummeret ditt. Når returen er mottatt og kontrollert, tilbakebetaler vi hele beløpet til din opprinnelige betalingsmåte innen ${STORE_CONFIG.returns.refundProcessingDays} virkedager.`,
            },
          },
          {
            "@type": "Question",
            name: "Hvilken garanti og reklamasjonsrett får jeg?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Alle produkter selges som helt nye i originalemballasje med 2 års garanti og full norsk forbrukerreklamasjonsrett (opptil 5 år etter forbrukerkjøpsloven på varer ment å vare vesentlig lenger enn 2 år).",
            },
          },
        ],
      },
      {
        "@type": "ItemList",
        name: "Utvalgte produkter hos Renform",
        numberOfItems: heroProducts.length,
        itemListElement: heroProducts.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${STORE_CONFIG.siteUrl}/products/${p.slug}`,
          name: p.title,
        })),
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      {/* Nordic Editorial Split Hero */}
      <section className="relative overflow-hidden border-b border-sf-border bg-sf-primary text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(47,93,80,0.30),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(180,76,46,0.18),_transparent_60%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-sf-accent-on-dark/35 bg-sf-accent-on-dark/10 px-3.5 py-1 text-xs font-semibold text-sf-accent-on-dark">
                <Sparkles className="h-3.5 w-3.5" />
                {products.length} produkter på lager · {brands.length} kjente
                merkevarer
              </p>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
                Kvalitetsprodukter for hjem og kjøkken — gratis levering i hele
                Norge.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-sf-on-dark-muted sm:text-lg">
                Hos {STORE_CONFIG.brandName} finner du hvitevarer,
                kjøkkenmaskiner, espressomaskiner, støvsugere, inneklima og
                smarthus fra ledende merker. Betal enkelt og trygt med{" "}
                <strong className="font-semibold text-white">
                  Visa, Mastercard, Apple Pay eller Google Pay
                </strong>{" "}
                (0 kr i gebyr og gratis frakt).
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <a
                  href="#alle-produkter"
                  className="inline-flex items-center gap-2 rounded-xl bg-sf-hero-cta px-6 py-3.5 text-sm font-semibold text-sf-primary shadow-lg shadow-black/25 transition-all hover:bg-sf-accent-on-dark"
                >
                  Utforsk alle {products.length} produkter
                  <ArrowRight className="h-4 w-4" />
                </a>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
                >
                  Søk i katalogen
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-sf-on-dark-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sf-accent-on-dark" />0 kr frakt
                  i Norge
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sf-accent-on-dark" />
                  Kryptert Stripe-betaling
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-sf-accent-on-dark" />
                  {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                </span>
              </div>
            </div>

            {/* Automatic Hero Product Showcase */}
            <div className="lg:col-span-6">
              <HeroProductShowcase
                products={heroProducts}
                totalProducts={products.length}
                minPrice={minPrice}
              />
            </div>
          </div>

          {/* Trust bar */}
          <div className="mt-14 grid grid-cols-1 gap-6 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-sf-accent-on-dark" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Gratis frakt i hele Norge
                </h2>
                <p className="mt-1 text-xs text-sf-on-dark-muted">
                  {STORE_CONFIG.shipping.handlingDaysMin}–
                  {STORE_CONFIG.shipping.handlingDaysMax} virkedager behandling +{" "}
                  {STORE_CONFIG.shipping.transitDaysMin}–
                  {STORE_CONFIG.shipping.transitDaysMax} virkedager levering.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-sf-accent-on-dark" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Sikker kort- &amp; mobilbetaling
                </h2>
                <p className="mt-1 text-xs text-sf-on-dark-muted">
                  Visa, Mastercard, Apple Pay &amp; Google Pay via Stripe. 0 kr
                  gebyr.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-sf-accent-on-dark" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  {STORE_CONFIG.returns.returnWindowDays} dagers returrett
                </h2>
                <p className="mt-1 text-xs text-sf-on-dark-muted">
                  0 kr returgebyr. Refusjon til opprinnelig betalingsmåte innen{" "}
                  {STORE_CONFIG.returns.refundProcessingDays} virkedager.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sf-accent-on-dark" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  CE-godkjent · Norsk garanti
                </h2>
                <p className="mt-1 text-xs text-sf-on-dark-muted">
                  Nye varer i originalemballasje. 2 års garanti og norsk
                  reklamasjonsrett.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Sliding Brand Logos Marquee */}
      <BrandMarquee availableBrands={brands} />

      {/* Visual Category Showcase */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sf-accent-text">
              {CATEGORIES.length} avdelinger
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-sf-ink sm:text-3xl">
              Utforsk etter kategori
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-accent-text hover:text-sf-accent-hover"
          >
            Åpne hele katalogen ({products.length})
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryCards.map((card) => (
            <Link
              key={card.category}
              href={`/shop?category=${card.category}`}
              className="group overflow-hidden rounded-2xl border border-sf-border bg-sf-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sf-accent hover:shadow-lg"
            >
              <div className="aspect-[4/3] overflow-hidden bg-sf-surface p-5">
                <img
                  src={card.image}
                  alt={card.label}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="border-t border-sf-border bg-sf-primary px-5 py-3.5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold group-hover:text-sf-accent-on-dark">
                    {card.label}{" "}
                    <span className="text-xs font-normal text-sf-on-dark-muted">
                      ({card.count})
                    </span>
                  </h3>
                  <ArrowRight className="h-4 w-4 text-sf-accent-on-dark transition-transform duration-300 group-hover:translate-x-1" />
                </div>
                <p className="mt-0.5 text-xs text-sf-on-dark-muted">{card.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Remaining category pills */}
        {extraCategories.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-sf-muted">
              Flere kategorier:
            </span>
            {extraCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-sf-border-input bg-sf-surface px-3.5 py-1.5 text-xs font-semibold text-sf-ink transition hover:border-sf-accent hover:text-sf-accent-text"
              >
                <span>{cat.label}</span>
                <span className="rounded-full bg-sf-surface-alt px-1.5 py-0.5 text-[11px] text-sf-muted">
                  {cat.count}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Filterable Product Catalog */}
      <HomepageCatalogSection products={products} />

      {/* Comparison Table of Featured Products */}
      <section className="border-t border-sf-border bg-sf-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sf-accent-text">
              Prisoversikt &amp; merker
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-sf-ink sm:text-3xl">
              Rask oversikt over utvalgte produkter
            </h2>
          </div>

          <ComparisonTable products={featuredComparison} />
        </div>
      </section>

      {/* How ordering works + FAQ */}
      <section className="border-t border-sf-border bg-sf-surface-alt py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-sf-ink">
              Enkel og trygg bestilling i hele Norge
            </h2>
            <p className="mt-2 text-sm text-sf-muted">
              Hos {STORE_CONFIG.brandName} handler du trygt med kryptert
              Stripe-betaling, tydelige priser inkl. 25 % mva og gratis frakt.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "1. Velg produkter",
                desc: "Utforsk våre 13 kategorier, legg varene i handlekurven og gå videre til kassen. Alle priser inkluderer 25 % mva og gratis frakt.",
              },
              {
                step: "2. Sikker betaling via Stripe",
                desc: "Betal trygt med Visa, Mastercard, Apple Pay eller Google Pay (0 kr gebyr). Betalingen er beskyttet med TLS/SSL-kryptering og 3D Secure.",
              },
              {
                step: "3. Rask og sporet levering",
                desc: `Vi sender innen ${STORE_CONFIG.shipping.handlingDaysMin}–${STORE_CONFIG.shipping.handlingDaysMax} virkedager (${STORE_CONFIG.shipping.transitDaysMin}–${STORE_CONFIG.shipping.transitDaysMax} virkedager leveringstid). Større hvitevarer varsles på forhånd av transportør.`,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-sf-border bg-sf-surface p-6 shadow-sm"
              >
                <CheckCircle2 className="h-6 w-6 text-sf-secondary" />
                <h3 className="mt-4 text-base font-semibold text-sf-ink">
                  {item.step}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-sf-muted">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="mt-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sf-accent-text">
                Ofte stilte spørsmål
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-sf-ink">
                Alt du lurer på før du bestiller
              </h2>
            </div>
            <div className="mt-6">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
