import catalogData from "./catalog.json";

export type ProductCategory =
  | "kjoleskap"
  | "smarthus"
  | "kjokkenmaskiner"
  | "stovsugere"
  | "mikrobolgeovner"
  | "airfryere"
  | "inneklima"
  | "klespleie"
  | "robotstovsugere"
  | "kaffe"
  | "innbygging"
  | "data"
  | "belysning"
  | "elsykler";

export interface ProductOption {
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  title: string;
  color: string;
  price: number;
  compareAtPrice: number | null;
  availability: "in_stock" | "out_of_stock";
  image: string;
}

export interface Product {
  id: string;
  sku: string;
  mpn: string;
  slug: string;
  title: string;
  shortTagline: string;
  description: string;
  highlights: string[];
  brand: string;
  category: ProductCategory;
  productType: string;
  googleProductCategory: string;
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  color: string;
  bulkyItem: boolean;
  weightKg: number;
  availability: "in_stock" | "out_of_stock";
  condition: "new";
  identifierExists: boolean;
  featured: boolean;
  images: {
    primary: string;
    gallery: string[];
  };
  specifications: Record<string, string>;
  options: ProductOption[];
  variants: ProductVariant[];
}

export interface CategoryMeta {
  id: ProductCategory;
  label: string;
  subtitle: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "kjoleskap",
    label: "Kjøleskap & frys",
    subtitle: "Kombiskap, side-by-side og kompakte kjøleskap",
  },
  {
    id: "smarthus",
    label: "Smarthus & sikkerhet",
    subtitle: "Kameraer, videodørklokker, sensorer og smartstyring",
  },
  {
    id: "kjokkenmaskiner",
    label: "Kjøkkenmaskiner",
    subtitle: "Foodprosessorer, kjøkken- og kokemaskiner",
  },
  {
    id: "stovsugere",
    label: "Støvsugere",
    subtitle: "Trådløse skaftstøvsugere, gulvstøvsugere og tepperensere",
  },
  {
    id: "mikrobolgeovner",
    label: "Mikrobølgeovner",
    subtitle: "Frittstående, kombi- og innbyggingsmodeller",
  },
  {
    id: "airfryere",
    label: "Airfryere",
    subtitle: "Sprø mat med lite olje – enkel og dobbel kurv",
  },
  {
    id: "kaffe",
    label: "Kaffe & espresso",
    subtitle: "Espressomaskiner og presisjonskaffekverner",
  },
  {
    id: "robotstovsugere",
    label: "Robotstøvsugere",
    subtitle: "Selvtømmende roboter med mopp og LiDAR",
  },
  {
    id: "inneklima",
    label: "Inneklima",
    subtitle: "Mobile klimaanlegg, varmepumper og luftrensere",
  },
  {
    id: "klespleie",
    label: "Klespleie & stryking",
    subtitle: "Dampstasjoner, strykesystemer og damp-klesskap",
  },
  {
    id: "innbygging",
    label: "Innbygging",
    subtitle: "Induksjonstopper og integrerte hvitevarer",
  },
  {
    id: "data",
    label: "Data & tilbehør",
    subtitle: "Webkamera, USB-C-dokking og laptopstativ",
  },
  {
    id: "belysning",
    label: "Belysning",
    subtitle: "Moderne LED-skrivebordslamper og arbeidslys",
  },
  {
    id: "elsykler",
    label: "Elsykler",
    subtitle: "250W elsykler godkjent for norsk vei (EN 15194)",
  },
];

export const CATEGORY_LABELS: Record<ProductCategory, string> =
  Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<
    ProductCategory,
    string
  >;

export const VALID_CATEGORY_SET = new Set<string>(CATEGORIES.map((c) => c.id));

export const PRODUCTS: Product[] = catalogData as unknown as Product[];

const PRODUCT_BY_SLUG = new Map<string, Product>(
  PRODUCTS.map((p) => [p.slug, p])
);

const PRODUCT_BY_ID = new Map<string, Product>();
const VARIANT_BY_SKU = new Map<
  string,
  { product: Product; variant: ProductVariant }
>();

for (const product of PRODUCTS) {
  PRODUCT_BY_ID.set(product.id, product);
  for (const variant of product.variants) {
    VARIANT_BY_SKU.set(variant.sku, { product, variant });
  }
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCT_BY_SLUG.get(slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCT_BY_ID.get(id) ?? VARIANT_BY_SKU.get(id)?.product;
}

export function resolveProductVariant(
  productIdOrSku: string,
  variantSku?: string
): { product: Product; variant: ProductVariant } | undefined {
  if (variantSku) {
    const found = VARIANT_BY_SKU.get(variantSku);
    if (found) return found;
  }
  const bySku = VARIANT_BY_SKU.get(productIdOrSku);
  if (bySku) return bySku;
  const product = PRODUCT_BY_ID.get(productIdOrSku);
  if (!product || product.variants.length === 0) return undefined;
  return { product, variant: product.variants[0] };
}

export function getAllBrands(): string[] {
  return Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort((a, b) =>
    a.localeCompare(b, "nb-NO")
  );
}
