import Link from "next/link";
import { Clock, CreditCard, Home, Mail, MapPin } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-sf-border bg-sf-primary text-sf-on-dark-muted">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Business Details (GMC required) */}
          <div className="space-y-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sf-accent text-white">
                <Home className="h-4 w-4" />
              </span>
              <span>{STORE_CONFIG.brandName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-sf-on-dark-muted">
              Norsk nettbutikk for hvitevarer, kjøkkenutstyr, inneklima,
              rengjøring og smarthus fra kjente merkevarer. Alle priser
              inkluderer 25 % mva og gratis levering i hele Norge.
            </p>
            <div className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-sf-primary-hover px-3 py-2 text-xs text-sf-accent-on-dark">
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>Sikker betaling via Stripe</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-sf-on-dark-muted">
              {STORE_CONFIG.payment.methods.map((method) => (
                <span
                  key={method}
                  className="rounded border border-white/20 bg-sf-primary-hover px-2 py-0.5"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Kontaktinformasjon */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Kontaktinformasjon
            </h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sf-accent-on-dark" />
                <div>
                  <p className="font-medium text-white">
                    {STORE_CONFIG.legalBusinessName}
                  </p>
                  <p>{STORE_CONFIG.businessAddress.street}</p>
                  <p>
                    {STORE_CONFIG.businessAddress.postalCode}{" "}
                    {STORE_CONFIG.businessAddress.city}
                  </p>
                  <p>{STORE_CONFIG.businessAddress.country}</p>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-sf-accent-on-dark" />
                <a
                  href={`mailto:${STORE_CONFIG.supportEmail}`}
                  className="text-sf-accent-on-dark underline-offset-4 hover:underline"
                >
                  {STORE_CONFIG.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sf-accent-on-dark" />
                <div>
                  <p>{STORE_CONFIG.supportHours}</p>
                  <p className="text-xs text-sf-on-dark-muted">
                    {STORE_CONFIG.responseSla}
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Snarveier */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Butikk &amp; Informasjon
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:text-white">
                  Alle produkter
                </Link>
              </li>
              <li>
                <Link href="/shop?category=kjoleskap" className="hover:text-white">
                  Kjøleskap &amp; frys
                </Link>
              </li>
              <li>
                <Link href="/shop?category=kjokkenmaskiner" className="hover:text-white">
                  Kjøkkenmaskiner
                </Link>
              </li>
              <li>
                <Link href="/shop?category=smarthus" className="hover:text-white">
                  Smarthus &amp; sikkerhet
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  Om oss
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Kontakt oss
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">
                  Handlekurv
                </Link>
              </li>
            </ul>
          </div>

          {/* Retningslinjer */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Kjøpsvilkår &amp; Retningslinjer
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shipping-policy" className="hover:text-white">
                  Frakt og levering
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white">
                  Retur og angrerett
                </Link>
              </li>
              <li>
                <Link href="/payment-policy" className="hover:text-white">
                  Betalingsvilkår
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Personvernerklæring
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="hover:text-white">
                  Salgsbetingelser
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-sf-on-dark-muted sm:flex-row">
          <p>
            © {year} {STORE_CONFIG.legalBusinessName} ({STORE_CONFIG.domain}).
            Alle rettigheter forbeholdt.
          </p>
          <p>
            Adresse: {STORE_CONFIG.businessAddress.formatted} · E-post:{" "}
            {STORE_CONFIG.supportEmail}
          </p>
        </div>
      </div>
    </footer>
  );
}
