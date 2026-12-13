import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, ShieldCheck, Truck } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Om oss",
  description: `Lær mer om ${STORE_CONFIG.brandName} – norsk nettbutikk for gamingbord og hev/senk-bord med base på Åfarnes i Møre og Romsdal.`,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/about`,
    siteName: STORE_CONFIG.brandName,
    title: `Om oss | ${STORE_CONFIG.brandName}`,
    description: `Lær mer om ${STORE_CONFIG.brandName} – norsk nettbutikk for gamingbord og hev/senk-bord med base på Åfarnes i Møre og Romsdal.`,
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
          {STORE_CONFIG.businessAddress.formatted} og selger gamingbord,
          hjørnebord, elektriske hev/senk-bord og skrivebord for gaming og
          hjemmekontor.
        </p>
        <p>
          Vårt mål er å gjøre det enkelt og trygt å kjøpe gamingbord på nett i
          Norge. Alle bord er på lager i Norge, selges som nye i
          originalemballasje og leveres flatpakket med verktøy og
          monteringsanvisning. Som forbruker har du full reklamasjonsrett
          etter forbrukerkjøpsloven (inntil 5 år).
        </p>
        <p>
          For å gi kundene våre en enkel og trygg handleopplevelse tilbyr vi{" "}
          <strong>{STORE_CONFIG.payment.methodLabel}</strong> med{" "}
          {STORE_CONFIG.payment.fee} kr i gebyr og gratis frakt i hele
          Fastlands-Norge. Du mottar ordrebekreftelse på e-post med en gang og
          betaler først når bordet er levert.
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
