import type { Metadata } from "next";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Betalingsvilkår",
  description: `Hos ${STORE_CONFIG.brandName} betaler du kontant ved levering i NOK – ingen forhåndsbetaling og ingen gebyrer.`,
  alternates: { canonical: "/payment-policy" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/payment-policy`,
    siteName: STORE_CONFIG.brandName,
    title: `Betalingsvilkår | ${STORE_CONFIG.brandName}`,
    description: `Hos ${STORE_CONFIG.brandName} betaler du kontant ved levering i NOK – ingen forhåndsbetaling og ingen gebyrer.`,
  },
};

export default function PaymentPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Betalingsvilkår
      </h1>
      <p className="mt-3 text-sm text-sf-muted">
        Gjelder for alle bestillinger hos {STORE_CONFIG.legalBusinessName} (
        {STORE_CONFIG.domain})
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-sf-ink">
        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            1. Betalingsmåte
          </h2>
          <p className="mt-2">
            Hos {STORE_CONFIG.brandName} betaler du{" "}
            <strong>kontant ved levering (oppkrav)</strong>. Du betaler ingenting
            når du bestiller på nettsiden – hele beløpet betales kontant til
            sjåføren når varen leveres til deg.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Ingen forhåndsbetaling og ingen kortopplysninger på nett</li>
            <li>Ha det eksakte beløpet klart i kontanter ved levering</li>
            <li>
              Sjåføren ringer deg før levering på telefonnummeret du oppga i
              kassen
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            2. Valuta, priser og avgifter
          </h2>
          <p className="mt-2">
            Alle priser oppgis i{" "}
            <strong>norske kroner ({STORE_CONFIG.currency})</strong> og
            inkluderer {STORE_CONFIG.vatRatePercent} % merverdiavgift (mva).
            Totalbeløpet som vises i kassen er det eksakte beløpet du betaler
            ved levering.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Oppkravsgebyr:</strong> {STORE_CONFIG.payment.fee} kr.
            </li>
            <li>
              <strong>Frakt i Fastlands-Norge:</strong>{" "}
              {STORE_CONFIG.shipping.shippingRate} kr (gratis frakt).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            3. Kvittering
          </h2>
          <p className="mt-2">
            Du mottar ordrebekreftelse på e-post straks bestillingen er
            registrert, og kvittering med {STORE_CONFIG.vatRatePercent} % mva.
            når betalingen er mottatt ved levering.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            4. Refusjon
          </h2>
          <p className="mt-2">
            Ved godkjent retur eller angrerett tilbakebetales beløpet via
            bankoverføring til kontoen du oppgir, innen{" "}
            {STORE_CONFIG.returns.refundProcessingDays} virkedager etter at vi
            har mottatt returen.
          </p>
          <p className="mt-2">
            Har du spørsmål om betaling? Kontakt oss på{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
