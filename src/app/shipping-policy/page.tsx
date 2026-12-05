import type { Metadata } from "next";
import { formatPrice, STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Frakt og levering",
  description: `Les om fraktpriser, behandlingstid og leveringstid for produkter og hvitevarer hos ${STORE_CONFIG.brandName} i Norge.`,
  alternates: { canonical: "/shipping-policy" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/shipping-policy`,
    siteName: STORE_CONFIG.brandName,
    title: `Frakt og levering | ${STORE_CONFIG.brandName}`,
    description: `Les om fraktpriser, behandlingstid og leveringstid for produkter og hvitevarer hos ${STORE_CONFIG.brandName} i Norge.`,
  },
};

export default function ShippingPolicyPage() {
  const { shipping } = STORE_CONFIG;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Frakt og levering
      </h1>
      <p className="mt-3 text-sm text-sf-muted">
        Gjelder for alle bestillinger hos {STORE_CONFIG.legalBusinessName} (
        {STORE_CONFIG.domain})
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-sf-ink">
        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            1. Leveringsområde
          </h2>
          <p className="mt-2">
            Vi leverer til hele Fastlands-Norge ({shipping.countriesServed.join(", ")}).
            Vi sender foreløpig ikke til Svalbard eller utenfor Norge.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            2. Fraktkostnad
          </h2>
          <p className="mt-2">
            <strong>
              Fraktkostnad:{" "}
              {shipping.shippingRate === 0
                ? "Gratis frakt (0 kr)"
                : formatPrice(shipping.shippingRate)}
            </strong>{" "}
            på alle bestillinger i Norge – både pakker og stykkgods. Det
            tilkommer ingen skjulte ekspedisjonsgebyrer eller betalingsgebyrer.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            3. Bestillingsfrist, behandlingstid og leveringstid
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>Bestillingsfrist (cut-off):</strong> Bestillinger lagt inn
              før kl. {shipping.cutoffTime} ({shipping.timezone}) på virkedager
              påbegynnes samme virkedag.
            </li>
            <li>
              <strong>Behandlingstid på lager:</strong> {shipping.handlingDaysMin}
              –{shipping.handlingDaysMax} virkedager (mandag–fredag).
            </li>
            <li>
              <strong>Transporttid (leveringstid):</strong>{" "}
              {shipping.transitDaysMin}–{shipping.transitDaysMax} virkedager
              etter utsendelse.
            </li>
            <li>
              <strong>Total estimert leveringstid:</strong>{" "}
              {shipping.handlingDaysMin + shipping.transitDaysMin}–
              {shipping.handlingDaysMax + shipping.transitDaysMax} virkedager.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            4. Slik leveres varene (pakke og stykkgods)
          </h2>
          <p className="mt-2">{shipping.carrierNote}</p>
          <p className="mt-2">
            Når bestillingen sendes fra vårt lager, mottar du en e-post med
            sporingsinformasjon. For større hvitevarer og volumiøse forsendelser
            kontakter transportøren deg for avtale om levering til oppgitt
            adresse. Kontroller alltid emballasjen ved mottak og meld eventuelle
            synlige transportskader til sjåføren og til oss på{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            5. Spørsmål om levering
          </h2>
          <p className="mt-2">
            Kontakt oss på{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
            >
              {STORE_CONFIG.supportEmail}
            </a>{" "}
            ({STORE_CONFIG.supportHours}). {STORE_CONFIG.responseSla}.
          </p>
        </section>
      </div>
    </div>
  );
}
