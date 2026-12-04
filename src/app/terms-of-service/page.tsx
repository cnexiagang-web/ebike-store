import type { Metadata } from "next";
import Link from "next/link";
import { STORE_CONFIG } from "@/config/store";

export const metadata: Metadata = {
  title: "Salgsbetingelser",
  description: `Standard salgsbetingelser for forbrukerkjøp hos ${STORE_CONFIG.legalBusinessName} (${STORE_CONFIG.domain}).`,
  alternates: { canonical: "/terms-of-service" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/terms-of-service`,
    siteName: STORE_CONFIG.brandName,
    title: `Salgsbetingelser | ${STORE_CONFIG.brandName}`,
    description: `Standard salgsbetingelser for forbrukerkjøp hos ${STORE_CONFIG.legalBusinessName} (${STORE_CONFIG.domain}).`,
  },
};

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        Salgsbetingelser
      </h1>
      <p className="mt-3 text-sm text-slate-500">
        Selger: {STORE_CONFIG.legalBusinessName} ·{" "}
        {STORE_CONFIG.businessAddress.formatted} · {STORE_CONFIG.supportEmail}
      </p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">1. Avtalen</h2>
          <p className="mt-2">
            Avtalen består av disse salgsbetingelsene, opplysninger gitt i
            bestillingsløsningen på {STORE_CONFIG.domain} og eventuelt særskilt
            avtalte vilkår. Avtalen utfylles av relevante lovbestemmelser i
            forbrukerkjøpsloven, angrerettloven og ehandelsloven.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">2. Partene</h2>
          <p className="mt-2">
            Selger er <strong>{STORE_CONFIG.legalBusinessName}</strong>,{" "}
            {STORE_CONFIG.businessAddress.formatted}, e-post:{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-emerald-700 underline"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            . Kjøper er den forbrukeren som foretar bestillingen.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            3. Pris og betaling
          </h2>
          <p className="mt-2">
            Den oppgitte prisen for varen er den totale prisen kjøper skal
            betale, inkludert {STORE_CONFIG.vatRatePercent} % mva og gratis
            frakt i Norge. Betaling skjer trygt på nett med{" "}
            <strong>{STORE_CONFIG.payment.methodLabel}</strong> via Stripe (0 kr
            gebyr). Se detaljer i vår{" "}
            <Link
              href="/payment-policy"
              className="font-medium text-emerald-700 underline"
            >
              betalingspolicy
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">4. Levering</h2>
          <p className="mt-2">
            Levering skjer innen{" "}
            {STORE_CONFIG.shipping.handlingDaysMin +
              STORE_CONFIG.shipping.transitDaysMin}
            –
            {STORE_CONFIG.shipping.handlingDaysMax +
              STORE_CONFIG.shipping.transitDaysMax}{" "}
            virkedager i Norge. Les fullstendige vilkår under{" "}
            <Link
              href="/shipping-policy"
              className="font-medium text-emerald-700 underline"
            >
              Frakt og levering
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            5. Angrerett, retur og reklamasjon
          </h2>
          <p className="mt-2">
            Kjøper har {STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp
            og full reklamasjonsrett etter norsk forbrukerkjøpslov (5 år for
            varer ment å vare vesentlig lenger enn 2 år) samt 2 års garanti. Se
            vår{" "}
            <Link
              href="/return-policy"
              className="font-medium text-emerald-700 underline"
            >
              Retur og angrerett
            </Link>{" "}
            for fremgangsmåte.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            6. Konfliktløsning
          </h2>
          <p className="mt-2">
            Klager rettes skriftlig til{" "}
            <a
              href={`mailto:${STORE_CONFIG.supportEmail}`}
              className="font-medium text-emerald-700 underline"
            >
              {STORE_CONFIG.supportEmail}
            </a>
            . Partene skal forsøke å løse eventuelle tvister i minnelighet.
            Dersom dette ikke lykkes, kan kjøperen ta kontakt med
            Forbrukertilsynet for mekling.
          </p>
        </section>
      </div>
    </div>
  );
}
