import type { Metadata } from "next";
import { formatPrice, STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Retur og angrerett",
  description: `${STORE_CONFIG.returns.returnWindowDays} dagers retur- og angrerett hos ${STORE_CONFIG.brandName}. Ingen returgebyr og rask tilbakebetaling via bankoverføring.`,
  alternates: { canonical: "/return-policy" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/return-policy`,
    siteName: STORE_CONFIG.brandName,
    title: `Retur og angrerett | ${STORE_CONFIG.brandName}`,
    description: `${STORE_CONFIG.returns.returnWindowDays} dagers retur- og angrerett hos ${STORE_CONFIG.brandName}. Ingen returgebyr og rask tilbakebetaling via bankoverføring.`,
  },
};

export default function ReturnPolicyPage() {
  const { returns } = STORE_CONFIG;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Retur og angrerett
      </h1>
      <p className="mt-3 text-sm text-sf-muted">
        Gjelder for alle kjøp hos {STORE_CONFIG.legalBusinessName} (
        {STORE_CONFIG.domain})
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-sf-ink">
        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            1. {returns.returnWindowDays} dagers returrett og angrerett
          </h2>
          <p className="mt-2">
            I tillegg til lovfestet 14 dagers angrerett etter norsk
            angrerettlov tilbyr vi{" "}
            <strong>{returns.returnWindowDays} dagers åpent kjøp</strong> fra
            den dagen du mottok varen.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            2. Betingelser for retur
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Angrerett / åpent kjøp:</strong> Varen må være ubrukt og i
              samme stand som ved mottak, komplett med alt medfølgende tilbehør,
              kabler, dokumentasjon og originalemballasje.
            </li>
            <li>
              <strong>Defekt eller transportskadet vare:</strong> Dersom varen
              har produksjonsfeil eller skade ved levering, har du full
              reklamasjonsrett etter forbrukerkjøpsloven (inntil 5 år).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            3. Returfrakt og gebyrer
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Returgebyr (restocking fee):</strong>{" "}
              {returns.restockingFee === 0
                ? "0 kr (ingen gebyrer)"
                : formatPrice(returns.restockingFee)}
              .
            </li>
            <li>
              <strong>Kostnad for returfrakt ved angrerett:</strong> Kunden
              dekker kostnaden for returfrakt ved bruk av angrerett / åpent kjøp.
            </li>
            <li>
              <strong>Kostnad for returfrakt ved feil eller skade:</strong>{" "}
              {STORE_CONFIG.brandName} dekker all returfrakt dersom varen er
              defekt, feillevert eller skadet under transport.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            4. Slik sender du en retur
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>
              Send en e-post til{" "}
              <a
                href={`mailto:${STORE_CONFIG.supportEmail}`}
                className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
              >
                {STORE_CONFIG.supportEmail}
              </a>{" "}
              innen {returns.returnWindowDays} dager etter levering med ditt
              ordrenummer og årsak til retur.
            </li>
            <li>
              Vi svarer innen 24 virketimer med returinstruksjoner og
              bekreftelse.
            </li>
            <li>
              Send varen forsvarlig innpakket til vår returadresse:
              <br />
              <strong className="text-sf-ink">
                {STORE_CONFIG.legalBusinessName},{" "}
                {STORE_CONFIG.businessAddress.formatted}
              </strong>
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            5. Angrerettskjema
          </h2>
          <p className="mt-2">
            Du kan benytte angreretten ved å sende oss en tydelig melding på
            e-post, eller ved å kopiere og fylle ut skjemaet under og sende det
            til{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            .
          </p>
          <div className="mt-3 rounded-xl border border-sf-border bg-sf-surface-alt p-4 text-sm">
            <p>
              Til: {STORE_CONFIG.legalBusinessName},{" "}
              {STORE_CONFIG.businessAddress.formatted},{" "}
              {STORE_CONFIG.supportEmail}
            </p>
            <p className="mt-2">
              Jeg/vi meddeler herved at jeg/vi ønsker å gå fra min/vår avtale
              om kjøp av følgende varer:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Ordrenummer og varenavn:</li>
              <li>Bestilt den / mottatt den:</li>
              <li>Forbrukerens navn og adresse:</li>
              <li>Kontonummer for tilbakebetaling:</li>
              <li>Dato og underskrift (kun ved innsending på papir):</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            6. Tilbakebetaling (refusjon)
          </h2>
          <p className="mt-2">
            Refusjon skjer via{" "}
            <strong>{returns.refundMethod}</strong>. Når returen er mottatt og
            kontrollert på vårt lager, behandles og utbetales refusjonen innen{" "}
            <strong>{returns.refundProcessingDays} virkedager</strong> (0 kr i
            returgebyr).
          </p>
        </section>
      </div>
    </div>
  );
      }
