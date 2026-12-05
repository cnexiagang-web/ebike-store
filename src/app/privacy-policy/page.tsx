import type { Metadata } from "next";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Personvernerklæring",
  description: `Personvernerklæring for ${STORE_CONFIG.legalBusinessName} (${STORE_CONFIG.domain}) i samsvar med GDPR og norsk personopplysningslov.`,
  alternates: { canonical: "/privacy-policy" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/privacy-policy`,
    siteName: STORE_CONFIG.brandName,
    title: `Personvernerklæring | ${STORE_CONFIG.brandName}`,
    description: `Personvernerklæring for ${STORE_CONFIG.legalBusinessName} (${STORE_CONFIG.domain}) i samsvar med GDPR og norsk personopplysningslov.`,
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
        Personvernerklæring
      </h1>
      <p className="mt-3 text-sm text-sf-muted">
        Behandlingsansvarlig: {STORE_CONFIG.legalBusinessName},{" "}
        {STORE_CONFIG.businessAddress.formatted}
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-sf-ink">
        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            1. Hvilke opplysninger vi samler inn
          </h2>
          <p className="mt-2">
            Når du legger inn en bestilling eller kontakter oss på{" "}
            {STORE_CONFIG.domain}, samler vi kun inn opplysninger som er
            nødvendige for å levere varen og yte kundeservice: navn,
            e-postadresse, telefonnummer og leveringsadresse (gateadresse,
            postnummer, poststed). Betalingskortinformasjon behandles direkte og
            kryptert av vår betalingsleverandør Stripe (PCI DSS Level 1) og
            lagres aldri på våre servere. Vi benytter i tillegg anonym,
            informasjonskapselfri besøksstatistikk uten lagring av rå IP-adresser.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            2. Formål og behandlingsgrunnlag
          </h2>
          <p className="mt-2">
            Personopplysningene behandles for å oppfylle kjøpsavtalen med deg
            (GDPR art. 6 nr. 1 bokstav b), herunder utsendelse av
            ordrebekreftelse, transport og levering av bestilte varer, samt
            håndtering av garanti, reklamasjon og retur (GDPR art. 6 nr. 1
            bokstav c).
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            3. Deling med tredjeparter
          </h2>
          <p className="mt-2">
            Vi selger aldri dine personopplysninger. Opplysninger deles kun med
            betalingsleverandør (Stripe) for å gjennomføre sikker betaling,
            transportpartner for levering av bestillingen din, samt teknisk
            e-postleverandør for utsendelse av ordre- og sporingsbekreftelse.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-sf-ink">
            4. Lagringstid og dine rettigheter
          </h2>
          <p className="mt-2">
            Ordreopplysninger oppbevares i henhold til norsk bokføringslov (5
            år). Du har rett til innsyn, retting, sletting og begrensning av
            behandlingen av dine personopplysninger. For å utøve dine
            rettigheter, send en e-post til{" "}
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
