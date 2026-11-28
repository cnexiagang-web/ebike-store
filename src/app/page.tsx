import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { CATEGORY_LABELS, ProductCategory, PRODUCTS } from "@/data/products";
import { formatPrice, STORE_CONFIG } from "@/config/store";
import { ProductCard } from "@/components/ProductCard";
import { RangeCalculator } from "@/components/RangeCalculator";
import { FaqAccordion } from "@/components/FaqAccordion";

const CATEGORY_CARDS: Array<{
  category: ProductCategory;
  subtitle: string;
  image: string;
}> = [
  {
    category: "city",
    subtitle: "Komfortabel pendling og oppreist sittestilling",
    image: "/images/bikes/ebk-001-main.jpg",
  },
  {
    category: "mountain",
    subtitle: "80 Nm krankmotor for skogssti og bratte bakker",
    image: "/images/bikes/ebk-002-main.jpg",
  },
  {
    category: "folding",
    subtitle: "Foldes på 15 sek – perfekt for bobil, båt og tog",
    image: "/images/bikes/ebk-004-main.jpg",
  },
  {
    category: "hybrid",
    subtitle: "Lettvekts sportshybrid for lange landeveisturer",
    image: "/images/bikes/ebk-005-main.jpg",
  },
];

export default function HomePage() {
  const heroBike = PRODUCTS[0];

  return (
    <div>
      {/* Nordic Editorial Split Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(15,23,42,0.9),_transparent_60%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                EN 15194 Godkjent i Norge · Gratis levering
              </p>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.1]">
                El-sykler bygget for norske veier — betal trygt ved levering.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
                Utforsk våre {PRODUCTS.length} nøye utvalgte 250W el-sykler for
                bypendling, terreng, sammenleggbar transport og landevei. Alle
                modeller leveres rett hjem i Norge med{" "}
                <strong className="font-semibold text-white">
                  {STORE_CONFIG.payment.methodLabel}
                </strong>{" "}
                og 0 kr i oppkravsgebyr.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400"
                >
                  Utforsk alle el-sykler
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#kalkulator"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
                >
                  Beregn rekkevidde
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />0 kr frakt
                  i Norge
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />0 kr
                  oppkravsgebyr
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
                </span>
              </div>
            </div>

            {/* Hero Visual Showcase Card */}
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 p-3 shadow-2xl backdrop-blur">
                <Link
                  href={`/products/${heroBike.slug}`}
                  className="block overflow-hidden rounded-2xl bg-slate-800"
                >
                  <img
                    src={heroBike.images.primary}
                    alt={heroBike.title}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <div className="mt-3 grid grid-cols-3 gap-2.5 px-1 pb-1 text-center">
                  <div className="rounded-xl bg-white/5 px-3 py-2.5">
                    <p className="text-[11px] text-slate-400">Motor</p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      250W · 25 km/t
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-3 py-2.5">
                    <p className="text-[11px] text-slate-400">Rekkevidde</p>
                    <p className="mt-0.5 text-sm font-bold text-emerald-400">
                      Opptil 120 km
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 px-3 py-2.5">
                    <p className="text-[11px] text-slate-400">Fra pris</p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {formatPrice(15490)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust bar */}
          <div className="mt-14 grid grid-cols-1 gap-6 border-t border-white/10 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Gratis frakt i hele Norge
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {STORE_CONFIG.shipping.handlingDaysMin}–
                  {STORE_CONFIG.shipping.handlingDaysMax} virkedager behandling +{" "}
                  {STORE_CONFIG.shipping.transitDaysMin}–
                  {STORE_CONFIG.shipping.transitDaysMax} virkedager levering.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Kontant ved levering (COD)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Ingen forhåndsbetaling på nett. 0 kr i oppkravsgebyr.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  {STORE_CONFIG.returns.returnWindowDays} dagers returrett
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  0 kr returgebyr. Refusjon via bankoverføring innen{" "}
                  {STORE_CONFIG.returns.refundProcessingDays} virkedager.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Godkjent i Norge (EN 15194)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  250W motor og 25 km/t assistanse. 2 års garanti og norsk
                  reklamasjonsrett.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Category Showcase */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Finn riktig sykkeltype
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Utforsk etter kategori
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Åpne hele katalogen
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((card) => (
            <Link
              key={card.category}
              href={`/shop?category=${card.category}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900"
            >
              <img
                src={card.image}
                alt={CATEGORY_LABELS[card.category]}
                className="aspect-[4/3] w-full object-cover opacity-80 transition-all duration-500 group-hover:scale-105 group-hover:opacity-65"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <h3 className="text-base font-bold">
                  {CATEGORY_LABELS[card.category]}
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">{card.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured bikes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              På lager i Norge
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Våre {PRODUCTS.length} el-sykler
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Alle priser inkluderer 25 % mva og gratis levering til din adresse
              i Norge.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Filtrer &amp; sorter alle modeller
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Interactive Range & Commute Savings Calculator */}
      <section
        id="kalkulator"
        className="border-y border-slate-200 bg-slate-50 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RangeCalculator />
        </div>
      </section>

      {/* Side-by-side Comparison Table */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Sammenlign spesifikasjoner
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Rask sammenligning av alle modeller
          </h2>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Modell</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Batteri</th>
                <th className="px-5 py-3.5">Rekkevidde</th>
                <th className="px-5 py-3.5">Vekt</th>
                <th className="px-5 py-3.5">Pris (inkl. mva)</th>
                <th className="px-5 py-3.5 text-right">Handling</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {PRODUCTS.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    <Link
                      href={`/products/${p.slug}`}
                      className="flex items-center gap-3 hover:text-emerald-700"
                    >
                      <img
                        src={p.images.primary}
                        alt={p.title}
                        className="h-10 w-14 rounded-md object-cover"
                        loading="lazy"
                      />
                      <span>{p.title.replace("E-Bike ", "")}</span>
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {CATEGORY_LABELS[p.category]}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {p.specs.battery.split("(")[0].trim()}
                  </td>
                  <td className="px-5 py-4 font-medium text-emerald-700">
                    {p.specs.range.split(" ")[0]} km
                  </td>
                  <td className="px-5 py-4 text-slate-600">{p.weightKg} kg</td>
                  <td className="px-5 py-4 font-bold text-slate-900">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/products/${p.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Se sykkel
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* How COD works + FAQ */}
      <section className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Enkel og trygg bestilling uten forhåndsbetaling
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Hos {STORE_CONFIG.brandName} betaler du først når el-sykkelen
              leveres. Ingen kortinformasjon lagres eller belastes i kassen.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: "1. Bestill på nett",
                desc: "Velg el-sykkel, legg i handlekurven og oppgi leveringsadresse og e-post i kassen. Du mottar ordrebekreftelse på e-post med ditt ordrenummer.",
              },
              {
                step: "2. Rask utsendelse fra lager",
                desc: `Bestillinger behandles innen ${STORE_CONFIG.shipping.handlingDaysMin}–${STORE_CONFIG.shipping.handlingDaysMax} virkedager og sendes med sporing (${STORE_CONFIG.shipping.transitDaysMin}–${STORE_CONFIG.shipping.transitDaysMax} virkedager leveringstid i Norge).`,
              },
              {
                step: "3. Betal ved levering",
                desc: "Betal nøyaktig beløp i NOK ved mottak (0 kr i frakt og 0 kr i oppkravsgebyr). Sykkelen leveres 85–90 % ferdigmontert med norsk bruksanvisning.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {item.step}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* FAQ Accordion */}
          <div className="mt-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Ofte stilte spørsmål
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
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
