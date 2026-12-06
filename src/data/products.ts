import catalogData from "./catalog.json";

export type ProductCategory =
  | "bysykler"
  | "terrengsykler"
  | "sammenleggbare"
  | "fatbike"
  | "lastesykler"
  | "hybrid";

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
    id: "bysykler",
    label: "Bysykler",
    subtitle: "Komfortable elsykler for pendling og hverdag i byen",
  },
  {
    id: "terrengsykler",
    label: "Terrengsykler",
    subtitle: "Elektriske terrengsykler for sti, skog og fjell",
  },
  {
    id: "fatbike",
    label: "Fatbike & Cruiser",
    subtitle: "Brede dekk for snø, sand og grus – og avslappet cruising",
  },
  {
    id: "hybrid",
    label: "Landevei & Hybrid",
    subtitle: "Lette og raske elsykler for lange turer på asfalt og grus",
  },
  {
    id: "sammenleggbare",
    label: "Sammenleggbare",
    subtitle: "Kompakte elsykler som enkelt tas med på buss, tog og båt",
  },
  {
    id: "lastesykler",
    label: "Lastesykler",
    subtitle: "Elektriske lastesykler for barn, handling og frakt",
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
