import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { STORE_CONFIG } from "@/config/store";
import { CartProvider } from "@/context/CartContext";
import { StorefrontShell } from "@/components/StorefrontShell";
import Tracker from "@/components/admin/Tracker";
import { getSettings } from "@/lib/admin/settings";

const inter = Inter({ subsets: ["latin"] });

const DEFAULT_TITLE = `${STORE_CONFIG.brandName} | Elsykler i Norge – by, terreng, fatbike og lastesykkel`;
const DEFAULT_DESCRIPTION =
  "Kjøp 250W elsykler godkjent for norsk vei – bysykler, terrengsykler, fatbikes, sammenleggbare elsykler, lastesykler og hybrid – med gratis levering, 30 dagers returrett og betaling kontant ved levering.";

export const metadata: Metadata = {
  metadataBase: new URL(STORE_CONFIG.siteUrl),
  applicationName: STORE_CONFIG.brandName,
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${STORE_CONFIG.brandName}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Renform",
    "elsykkel",
    "elsykler på nett",
    "el-sykkel",
    "bysykkel",
    "el-terrengsykkel",
    "fatbike",
    "sammenleggbar elsykkel",
    "el-lastesykkel",
    "hybrid elsykkel",
    "nettbutikk Norge",
    "gratis frakt",
  ],
  authors: [{ name: STORE_CONFIG.legalBusinessName, url: STORE_CONFIG.siteUrl }],
  creator: STORE_CONFIG.legalBusinessName,
  publisher: STORE_CONFIG.legalBusinessName,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "nb_NO",
    url: STORE_CONFIG.siteUrl,
    siteName: STORE_CONFIG.brandName,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: STORE_CONFIG.googleSiteVerification
    ? { google: STORE_CONFIG.googleSiteVerification }
    : undefined,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings().catch(() => null);
  const announcement =
    typeof settings?.announcement === "string" &&
    settings.announcement.trim() &&
    !/apple pay|google pay|visa|mastercard|kort/i.test(settings.announcement)
      ? settings.announcement.trim()
      : undefined;

  const globalJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${STORE_CONFIG.siteUrl}/#organization`,
        name: STORE_CONFIG.legalBusinessName,
        url: STORE_CONFIG.siteUrl,
        logo: `${STORE_CONFIG.siteUrl}/icon.svg`,
        email: STORE_CONFIG.supportEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: STORE_CONFIG.businessAddress.street,
          postalCode: STORE_CONFIG.businessAddress.postalCode,
          addressLocality: STORE_CONFIG.businessAddress.city,
          addressRegion: STORE_CONFIG.businessAddress.region,
          addressCountry: STORE_CONFIG.businessAddress.countryCode,
        },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: STORE_CONFIG.supportEmail,
          availableLanguage: ["nb", "no"],
          areaServed: STORE_CONFIG.businessAddress.countryCode,
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: STORE_CONFIG.businessAddress.countryCode,
          returnPolicyCategory:
            "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: STORE_CONFIG.returns.returnWindowDays,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees:
            STORE_CONFIG.returns.returnShippingResponsibility === "merchant"
              ? "https://schema.org/FreeReturn"
              : "https://schema.org/ReturnShippingFees",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${STORE_CONFIG.siteUrl}/#website`,
        url: STORE_CONFIG.siteUrl,
        name: STORE_CONFIG.brandName,
        inLanguage: STORE_CONFIG.locale,
        publisher: {
          "@id": `${STORE_CONFIG.siteUrl}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${STORE_CONFIG.siteUrl}/shop?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html lang={STORE_CONFIG.language}>
      <head>
        {/* Google tag (gtag.js) */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=AW-18613985113"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());

gtag('config', 'AW-18613985113');`,
          }}
        />
      </head>
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
        <CartProvider>
          <StorefrontShell announcement={announcement}>
            {children}
          </StorefrontShell>
        </CartProvider>
        <Tracker />
      </body>
    </html>
  );
}
