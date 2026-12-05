import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, ShieldCheck, Truck } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Om oss",
  description: `Lær mer om ${STORE_CONFIG.brandName} – norsk nettbutikk for hvitevarer, kjøkkenutstyr, inneklima og smarthus med base på Åfarnes i Møre og Romsdal.`,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/about`,
    siteName: STORE_CONFIG.brandName,
    title: `Om oss | ${STORE_CONFIG.brandName}`,
    description: `Lær mer om ${STORE_CONFIG.brandName} – norsk nettbutikk for hvitevarer, kjøkkenutstyr, inneklima og smarthus med base på Åfarnes i Møre og Romsdal.`,
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Om {STORE_CONFIG.brandName}
      </h1>

      <div className="mt-6 space-y-5 text-base leading-relaxed text-sf-ink">
        <p>
          <strong>{STORE_CONFIG.legalBusinessName}</strong> holder til på{" "}
          {STORE_CONFIG.businessAddress.formatted} og tilbyr et bredt og nøye
          utvalgt sortiment av hvitevarer, kjøkkenmaskiner, espressomaskiner,
          støvsugere, inneklima og smarthusprodukter for norske hjem.
        </p>
        <p>
          Vårt mål er å gjøre det enkelt og trygt å handle kvalitetsprodukter
          fra anerkjente merkevarer på nett i Norge. Alle elektriske produkter
          er CE-merket for europeisk og norsk strømnett (230V) og selges nye i
          originalemballasje med 2 års garanti og full norsk reklamasjonsrett.
        </p>
        <p>
          For å gi kundene våre en enkel og trygg handleopplevelse tilbyr vi{" "}
          <strong>{STORE_CONFIG.payment.methodLabel}</strong> gjennom Stripe
          med {STORE_CONFIG.payment.fee} kr i betalingsgebyr og gratis frakt i
          hele Fastlands-Norge. Du mottar kvittering på e-post med en gang og
          følger sendingen med sporing helt frem.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
          <MapPin className="h-5 w-5 text-sf-secondary" />
          <h2 className="mt-3 text-base font-semibold text-sf-ink">
            Forretningsadresse
          </h2>
          <p className="mt-2 text-sm text-sf-ink">
            {STORE_CONFIG.legalBusinessName}
            <br />
            {STORE_CONFIG.businessAddress.street}
            <br />
            {STORE_CONFIG.businessAddress.postalCode}{" "}
            {STORE_CONFIG.businessAddress.city}
            <br />
            {STORE_CONFIG.businessAddress.country}
          </p>
        </div>

        <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
          <Mail className="h-5 w-5 text-sf-secondary" />
          <h2 className="mt-3 text-base font-semibold text-sf-ink">
            Kundeservice på e-post
          </h2>
          <p className="mt-2 text-sm text-sf-ink">
            E-post:{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            <br />
            Åpningstider: {STORE_CONFIG.supportHours}
            <br />
            {STORE_CONFIG.responseSla}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-sf-border bg-sf-surface p-6 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Truck className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
          <div className="text-sm text-sf-ink">
            <strong className="text-sf-ink">Gratis frakt i Norge</strong>
            <p className="mt-1">
              Rask behandling ({STORE_CONFIG.shipping.handlingDaysMin}–
              {STORE_CONFIG.shipping.handlingDaysMax} virkedager) og trygg
              levering hjem til deg.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
          <div className="text-sm text-sf-ink">
            <strong className="text-sf-ink">
              {STORE_CONFIG.returns.returnWindowDays} dagers returrett
            </strong>
            <p className="mt-1">
              Full oversikt i vår{" "}
              <Link
                href="/return-policy"
                className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
              >
                retur- og angrerettspolicy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
