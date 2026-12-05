import Link from "next/link";

interface BrandLogoDef {
  /** Exact brand filter value matching catalog.json `brand` */
  brand: string;
  /** Render crisp inline SVG wordmark matching each brand's typographic silhouette */
  render: () => React.ReactNode;
}

const BRAND_LOGOS: BrandLogoDef[] = [
  {
    brand: "Bosch",
    render: () => (
      <svg viewBox="0 0 132 32" className="h-6 w-auto" aria-hidden="true">
        <circle cx="14" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="2.1" />
        <path d="M9.5 11.5v9M18.5 11.5v9M9.5 16h9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        <text x="31" y="22.5" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="19" letterSpacing="1.6" fill="currentColor">BOSCH</text>
      </svg>
    ),
  },
  {
    brand: "Samsung",
    render: () => (
      <svg viewBox="0 0 132 32" className="h-5 w-auto" aria-hidden="true">
        <text x="66" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="18.5" letterSpacing="2.8" fill="currentColor">SAMSUNG</text>
      </svg>
    ),
  },
  {
    brand: "Miele",
    render: () => (
      <svg viewBox="0 0 98 32" className="h-6 w-auto" aria-hidden="true">
        <text x="49" y="23" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700" fontSize="22" letterSpacing="0.8" fill="currentColor">Miele</text>
      </svg>
    ),
  },
  {
    brand: "Siemens",
    render: () => (
      <svg viewBox="0 0 124 32" className="h-5 w-auto" aria-hidden="true">
        <text x="62" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="18" letterSpacing="2.4" fill="currentColor">SIEMENS</text>
      </svg>
    ),
  },
  {
    brand: "Liebherr",
    render: () => (
      <svg viewBox="0 0 132 32" className="h-5 w-auto" aria-hidden="true">
        <text x="66" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="17" letterSpacing="2" fill="currentColor">LIEBHERR</text>
      </svg>
    ),
  },
  {
    brand: "LG",
    render: () => (
      <svg viewBox="0 0 72 32" className="h-6 w-auto" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M16 10v9h4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12.5" cy="12.5" r="1.4" fill="currentColor" />
        <text x="34" y="23" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="20" letterSpacing="0.6" fill="currentColor">LG</text>
      </svg>
    ),
  },
  {
    brand: "AEG",
    render: () => (
      <svg viewBox="0 0 82 32" className="h-6 w-auto" aria-hidden="true">
        <text x="41" y="23.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="22" letterSpacing="4" fill="currentColor">AEG</text>
      </svg>
    ),
  },
  {
    brand: "Philips",
    render: () => (
      <svg viewBox="0 0 116 32" className="h-5 w-auto" aria-hidden="true">
        <text x="58" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="19" letterSpacing="2.4" fill="currentColor">PHILIPS</text>
      </svg>
    ),
  },
  {
    brand: "Ninja",
    render: () => (
      <svg viewBox="0 0 98 32" className="h-5 w-auto" aria-hidden="true">
        <text x="49" y="23" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="20.5" letterSpacing="2.6" fill="currentColor">NINJA</text>
      </svg>
    ),
  },
  {
    brand: "KitchenAid",
    render: () => (
      <svg viewBox="0 0 138 32" className="h-6 w-auto" aria-hidden="true">
        <text x="69" y="22.5" textAnchor="middle" fontFamily="'Trebuchet MS', Arial, sans-serif" fontWeight="800" fontSize="19" letterSpacing="-0.2" fill="currentColor">KitchenAid</text>
      </svg>
    ),
  },
  {
    brand: "Kenwood",
    render: () => (
      <svg viewBox="0 0 132 32" className="h-5 w-auto" aria-hidden="true">
        <text x="66" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="17" letterSpacing="2.2" fill="currentColor">KENWOOD</text>
      </svg>
    ),
  },
  {
    brand: "Magimix",
    render: () => (
      <svg viewBox="0 0 116 32" className="h-6 w-auto" aria-hidden="true">
        <text x="58" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="20" letterSpacing="0.4" fill="currentColor">magimix</text>
      </svg>
    ),
  },
  {
    brand: "Krups",
    render: () => (
      <svg viewBox="0 0 100 32" className="h-5 w-auto" aria-hidden="true">
        <text x="50" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="20" letterSpacing="2" fill="currentColor">KRUPS</text>
      </svg>
    ),
  },
  {
    brand: "Vorwerk",
    render: () => (
      <svg viewBox="0 0 128 32" className="h-5 w-auto" aria-hidden="true">
        <text x="64" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="17.5" letterSpacing="2.2" fill="currentColor">VORWERK</text>
      </svg>
    ),
  },
  {
    brand: "Dyson",
    render: () => (
      <svg viewBox="0 0 92 32" className="h-6 w-auto" aria-hidden="true">
        <text x="46" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="21.5" letterSpacing="-0.6" fill="currentColor">dyson</text>
      </svg>
    ),
  },
  {
    brand: "La Marzocco",
    render: () => (
      <svg viewBox="0 0 154 32" className="h-5 w-auto" aria-hidden="true">
        <text x="77" y="21.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="14.5" letterSpacing="1.8" fill="currentColor">LA MARZOCCO</text>
      </svg>
    ),
  },
  {
    brand: "Profitec",
    render: () => (
      <svg viewBox="0 0 122 32" className="h-5 w-auto" aria-hidden="true">
        <text x="61" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="17" letterSpacing="2.4" fill="currentColor">PROFITEC</text>
      </svg>
    ),
  },
  {
    brand: "De'Longhi",
    render: () => (
      <svg viewBox="0 0 130 32" className="h-6 w-auto" aria-hidden="true">
        <text x="65" y="22.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="19.5" letterSpacing="0.3" fill="currentColor">De&apos;Longhi</text>
      </svg>
    ),
  },
  {
    brand: "Midea",
    render: () => (
      <svg viewBox="0 0 98 32" className="h-6 w-auto" aria-hidden="true">
        <text x="49" y="22.5" textAnchor="middle" fontFamily="'Trebuchet MS', Arial, sans-serif" fontWeight="700" fontSize="21" letterSpacing="0.4" fill="currentColor">Midea</text>
      </svg>
    ),
  },
  {
    brand: "Kärcher",
    render: () => (
      <svg viewBox="0 0 124 32" className="h-5 w-auto" aria-hidden="true">
        <text x="62" y="20.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="17" letterSpacing="1.8" fill="currentColor">KÄRCHER</text>
        <rect x="16" y="24" width="92" height="2.4" rx="1" fill="currentColor" opacity="0.7" />
      </svg>
    ),
  },
  {
    brand: "Roborock",
    render: () => (
      <svg viewBox="0 0 118 32" className="h-5 w-auto" aria-hidden="true">
        <text x="59" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="18.5" letterSpacing="0.8" fill="currentColor">roborock</text>
      </svg>
    ),
  },
  {
    brand: "Ecovacs",
    render: () => (
      <svg viewBox="0 0 120 32" className="h-5 w-auto" aria-hidden="true">
        <text x="60" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="16.5" letterSpacing="2.4" fill="currentColor">ECOVACS</text>
      </svg>
    ),
  },
  {
    brand: "Bauknecht",
    render: () => (
      <svg viewBox="0 0 132 32" className="h-6 w-auto" aria-hidden="true">
        <text x="66" y="22.5" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontStyle="italic" fontSize="19.5" letterSpacing="0.2" fill="currentColor">Bauknecht</text>
      </svg>
    ),
  },
  {
    brand: "Wisberg",
    render: () => (
      <svg viewBox="0 0 120 32" className="h-5 w-auto" aria-hidden="true">
        <text x="60" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="17" letterSpacing="2.2" fill="currentColor">WISBERG</text>
      </svg>
    ),
  },
  {
    brand: "Anker",
    render: () => (
      <svg viewBox="0 0 98 32" className="h-5 w-auto" aria-hidden="true">
        <text x="49" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontSize="19" letterSpacing="2.2" fill="currentColor">ANKER</text>
      </svg>
    ),
  },
  {
    brand: "Reolink",
    render: () => (
      <svg viewBox="0 0 106 32" className="h-6 w-auto" aria-hidden="true">
        <text x="53" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="19.5" letterSpacing="0.3" fill="currentColor">reolink</text>
      </svg>
    ),
  },
  {
    brand: "TP-Link",
    render: () => (
      <svg viewBox="0 0 108 32" className="h-6 w-auto" aria-hidden="true">
        <text x="54" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="19" letterSpacing="0.2" fill="currentColor">tp-link</text>
      </svg>
    ),
  },
  {
    brand: "Bose",
    render: () => (
      <svg viewBox="0 0 88 32" className="h-6 w-auto" aria-hidden="true">
        <text x="44" y="22.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontStyle="italic" fontSize="20.5" letterSpacing="2.2" fill="currentColor">BOSE</text>
      </svg>
    ),
  },
  {
    brand: "Denon",
    render: () => (
      <svg viewBox="0 0 106 32" className="h-5 w-auto" aria-hidden="true">
        <text x="53" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="18.5" letterSpacing="2.8" fill="currentColor">DENON</text>
      </svg>
    ),
  },
  {
    brand: "Ring",
    render: () => (
      <svg viewBox="0 0 72 32" className="h-6 w-auto" aria-hidden="true">
        <text x="36" y="23" textAnchor="middle" fontFamily="'Trebuchet MS', Arial, sans-serif" fontWeight="800" fontSize="22" letterSpacing="-0.3" fill="currentColor">ring</text>
      </svg>
    ),
  },
  {
    brand: "Gorenje",
    render: () => (
      <svg viewBox="0 0 112 32" className="h-6 w-auto" aria-hidden="true">
        <text x="56" y="22" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="19.5" letterSpacing="0.2" fill="currentColor">gorenje</text>
      </svg>
    ),
  },
  {
    brand: "Ankarsrum",
    render: () => (
      <svg viewBox="0 0 144 32" className="h-5 w-auto" aria-hidden="true">
        <text x="72" y="21.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="15.5" letterSpacing="2.2" fill="currentColor">ANKARSRUM</text>
      </svg>
    ),
  },
];

interface BrandMarqueeProps {
  availableBrands?: string[];
}

export function BrandMarquee({ availableBrands }: BrandMarqueeProps) {
  const logos =
    availableBrands && availableBrands.length > 0
      ? BRAND_LOGOS.filter((item) => availableBrands.includes(item.brand))
      : BRAND_LOGOS;

  if (logos.length === 0) return null;

  return (
    <section
      aria-label="Kjente merkevarer hos Renform"
      className="border-b border-sf-border bg-sf-surface-alt py-7"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-sf-muted">
          Originale produkter fra kjente merkevarer
        </p>
      </div>

      <div className="brand-marquee-wrap relative mt-5 overflow-hidden">
        {/* Soft horizontal fade edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-sf-surface-alt to-transparent sm:w-28"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-sf-surface-alt to-transparent sm:w-28"
        />

        <div className="brand-marquee-track flex w-max items-center">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1 || undefined}
              className="flex shrink-0 items-center gap-4 pr-4 sm:gap-5 sm:pr-5"
            >
              {logos.map((item) => (
                <Link
                  key={`${dupIdx}-${item.brand}`}
                  href={`/shop?brand=${encodeURIComponent(item.brand)}`}
                  tabIndex={dupIdx === 1 ? -1 : undefined}
                  title={`Se alle produkter fra ${item.brand}`}
                  aria-label={`Se produkter fra ${item.brand}`}
                  className="group flex h-12 shrink-0 items-center justify-center rounded-xl border border-sf-border bg-sf-surface px-5 text-sf-muted shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sf-accent hover:text-sf-ink hover:shadow-md"
                >
                  {item.render()}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
