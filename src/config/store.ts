export const STORE_CONFIG = {
  brandName: "Renform",
  legalBusinessName: "Renform",
  domain: "renform.shop",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.renform.shop"
  ).replace(/\/+$/, ""),
  supportEmail: "support@renform.shop",
  businessAddress: {
    street: "Langfjordsstranda 24",
    postalCode: "6360",
    city: "Åfarnes",
    region: "Møre og Romsdal",
    country: "Norge",
    countryCode: "NO",
    formatted: "Langfjordsstranda 24, 6360 Åfarnes, Norge",
  },
  supportHours: "Mandag–fredag, 09:00–17:00 (CET/CEST)",
  responseSla: "Svar på e-post innen 24 virketimer",
  language: "nb",
  locale: "nb-NO",
  currency: "NOK",
  vatIncluded: true,
  vatRatePercent: 25,
  payment: {
    providerName: "Stripe",
    methodLabel: "Kortbetaling (Visa, Mastercard, Apple Pay & Google Pay)",
    shortLabel: "Sikker kortbetaling (Stripe)",
    methods: ["Visa", "Mastercard", "Apple Pay", "Google Pay"],
    fee: 0,
    acceptedCurrencies: ["NOK"],
  },
  shipping: {
    countriesServed: ["Norge"],
    countryCodes: ["NO"],
    handlingDaysMin: 1,
    handlingDaysMax: 2,
    transitDaysMin: 2,
    transitDaysMax: 5,
    cutoffTime: "14:00",
    timezone: "CET/CEST (Oslo)",
    shippingRate: 0,
    carrierNote:
      "Mindre varer sendes som sporet pakke til utleveringssted eller dør. Større hvitevarer og volumiøse produkter (f.eks. kjøleskap, side-by-side og klimaanlegg) leveres som stykkgods til fortauskant eller avtalt leveringspunkt med sporingsnummer og forhåndsvarsel fra transportør.",
  },
  returns: {
    returnWindowDays: 30,
    refundProcessingDays: 5,
    restockingFee: 0,
    returnShippingResponsibility: "customer" as "customer" | "merchant",
    refundMethod:
      "Tilbakebetaling til opprinnelig betalingsmåte (Visa, Mastercard, Apple Pay eller Google Pay)",
  },
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "Ffm24SAjisBED8i2s_JyeHnUjo_FThVm7AB9qudNGso",
} as const;

export function formatPrice(amount: number): string {
  return (
    new Intl.NumberFormat(STORE_CONFIG.locale, {
      maximumFractionDigits: 0,
    }).format(amount) + " kr"
  );
}

export function formatFeedPrice(amount: number): string {
  return `${amount.toFixed(2)} ${STORE_CONFIG.currency}`;
}
