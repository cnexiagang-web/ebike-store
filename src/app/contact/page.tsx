import type { Metadata } from "next";
import { Clock, Mail, MapPin } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Kontakt oss",
  description: `Kontakt ${STORE_CONFIG.brandName} på e-post (${STORE_CONFIG.supportEmail}) eller besøk vår adresse i ${STORE_CONFIG.businessAddress.city}, Norge.`,
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: `${STORE_CONFIG.siteUrl}/contact`,
    siteName: STORE_CONFIG.brandName,
    title: `Kontakt oss | ${STORE_CONFIG.brandName}`,
    description: `Kontakt ${STORE_CONFIG.brandName} på e-post (${STORE_CONFIG.supportEmail}) eller besøk vår adresse i ${STORE_CONFIG.businessAddress.city}, Norge.`,
  },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-sf-ink">
          Kontakt oss
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-sf-muted">
          Har du spørsmål om våre produkter, spesifikasjoner, levering, retur
          eller din bestilling? Vi håndterer all kundeservice skriftlig via
          e-post slik at du alltid får tydelige og dokumenterte svar.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
              <div>
                <h2 className="text-sm font-semibold text-sf-ink">
                  Kundeservice (e-post)
                </h2>
                <a
                  href={`mailto:${STORE_CONFIG.supportEmail}`}
                  className="mt-1 block text-sm font-medium text-sf-accent-text underline hover:text-sf-accent-hover"
                >
                  {STORE_CONFIG.supportEmail}
                </a>
                <p className="mt-1 text-xs text-sf-muted">
                  {STORE_CONFIG.responseSla}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
              <div>
                <h2 className="text-sm font-semibold text-sf-ink">
                  Forretningsadresse
                </h2>
                <p className="mt-1 text-sm text-sf-ink">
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
            </div>
          </div>

          <div className="rounded-2xl border border-sf-border bg-sf-surface-alt p-6">
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-sf-secondary" />
              <div>
                <h2 className="text-sm font-semibold text-sf-ink">
                  Åpningstider kundeservice
                </h2>
                <p className="mt-1 text-sm text-sf-ink">
                  {STORE_CONFIG.supportHours}
                </p>
                <p className="mt-1 text-xs text-sf-muted">
                  Stengt lørdag, søndag og norske helligdager.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
