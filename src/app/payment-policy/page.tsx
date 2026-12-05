import type { Metadata } from "next";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Betalingsvilkår",
  description: `Hos ${STORE_CONFIG.brandName} betaler du trygt på nett i NOK med Visa, Mastercard, Apple Pay og Google Pay via Stripe uten betalingsgebyrer.`,
  alternates: { canonical: "/payment-policy" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/payment-policy`,
    siteName: STORE_CONFIG.brandName,
    title: `Betalingsvilkår | ${STORE_CONFIG.brandName}`,
    description: `Hos ${STORE_CONFIG.brandName} betaler du trygt på nett i NOK med Visa, Mastercard, Apple Pay og Google Pay via Stripe uten betalingsgebyrer.`,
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
            1. Godkjente betalingsmåter
          </h2>
          <p className="mt-2">
            Hos {STORE_CONFIG.brandName} tilbyr vi sikker nettbetaling gjennom{" "}
            <strong>{STORE_CONFIG.payment.providerName}</strong> med følgende
            betalingsmetoder:
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>Visa (debet- og kredittkort)</li>
            <li>Mastercard (debet- og kredittkort)</li>
            <li>Apple Pay</li>
            <li>Google Pay</li>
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
            Totalbeløpet som vises i kassen er det eksakte beløpet som belastes
            ved bestilling.
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            <li>
              <strong>Betalingsgebyr:</strong> {STORE_CONFIG.payment.fee} kr.
            </li>
            <li>
              <strong>Frakt i Fastlands-Norge:</strong>{" "}
              {STORE_CONFIG.shipping.shippingRate} kr (gratis frakt).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            3. Sikkerhet og kryptering
          </h2>
          <p className="mt-2">
            All betalingsbehandling utføres av Stripe (PCI DSS Level 1-sertifisert
            betalingsleverandør) over kryptert TLS/SSL-tilkobling med støtte for
            3D Secure-autentisering. {STORE_CONFIG.brandName} ser, behandler
            eller lagrer aldri ditt fulle kortnummer eller CVC-kode.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            4. Kvittering og refusjon
          </h2>
          <p className="mt-2">
            Straks betalingen er godkjent, mottar du ordrebekreftelse og
            kvittering på e-post. Ved godkjent retur eller angrerett tilbakebetales
            beløpet til din opprinnelige betalingsmåte innen{" "}
            {STORE_CONFIG.returns.refundProcessingDays} virkedager.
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
