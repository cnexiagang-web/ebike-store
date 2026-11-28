export const STORE_CONFIG = {
  brandName: "E-Bike",
  legalBusinessName: "E-Bike",
  domain: "electric-e-bike.co",
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.electric-e-bike.co"
  ).replace(/\/+$/, ""),
  supportEmail: "support@electric-e-bike.co",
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
    methodLabel: "Kontant ved levering (Postoppkrav / COD)",
    shortLabel: "Betal ved levering (COD)",
    codFee: 0,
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
      "El-sykler leveres som stykkgods til dør eller avtalt leveringspunkt med sporingsnummer. Sykkelen leveres 85–90 % ferdigmontert i beskyttende transporteske.",
  },
  returns: {
    returnWindowDays: 30,
    refundProcessingDays: 5,
    restockingFee: 0,
    returnShippingResponsibility: "customer" as "customer" | "merchant",
    refundMethod: "Bankoverføring til oppgitt kontonummer",
  },
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "Z8JNFqBpUBvcomP94WjZJYNJr13Y2k4p2DvQhiycBxY",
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
