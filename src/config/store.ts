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
  // Not registered in Merverdiavgiftsregisteret: no MVA is charged or shown.
  vatIncluded: false,
  vatRatePercent: 0,
  payment: {
    providerName: "Betaling ved levering",
    methodLabel: "Kontant ved levering (oppkrav)",
    shortLabel: "Betal ved levering",
    methods: ["Kontant ved levering"],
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
      "Alle bord sendes fra vårt lager i Norge og leveres flatpakket i solid emballasje med verktøy og monteringsanvisning. Større bord sendes som stykkgods/hjemlevering med sporingsnummer og forhåndsvarsel fra transportør.",
  },
  returns: {
    returnWindowDays: 30,
    refundProcessingDays: 5,
    restockingFee: 0,
    returnShippingResponsibility: "customer" as "customer" | "merchant",
    refundMethod:
      "bankoverføring til kontoen du oppgir",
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
