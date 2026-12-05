import {
  CATEGORIES,
  Product,
  ProductCategory,
  PRODUCTS,
  VALID_CATEGORY_SET,
} from "./products";
import { ensureCatalog, allProducts, plainText } from "@/lib/admin/catalog";

interface AdminVariant {
  id?: string;
  sku?: string;
  title?: string;
  price?: number;
  basePrice?: number;
  compareAt?: number | null;
  available?: boolean;
  stock?: number | null;
  image?: string | null;
}

interface AdminProduct {
  handle: string;
  title?: string;
  vendor?: string;
  type?: string;
  html?: string;
  images?: string[];
  collections?: string[];
  bulky?: boolean;
  hidden?: boolean;
  variants?: AdminVariant[];
  options?: Array<{ name: string; values: string[] }>;
}

const STATIC_BY_SLUG = new Map<string, Product>(
  PRODUCTS.map((p) => [p.slug, p])
);

const DEFAULT_GPC_BY_CAT: Record<ProductCategory, string> = {
  kjoleskap: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Refrigerators",
  smarthus: "Electronics > Electronics Accessories",
  kjokkenmaskiner: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Food Mixers & Blenders",
  stovsugere: "Home & Garden > Household Appliances > Vacuums",
  mikrobolgeovner: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Microwave Ovens",
  airfryere: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Deep Fryers",
  kaffe: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Coffee Makers & Espresso Machines",
  robotstovsugere: "Home & Garden > Household Appliances > Vacuums",
  inneklima: "Home & Garden > Household Appliances > Climate Control Appliances",
  klespleie: "Home & Garden > Household Appliances > Laundry Appliances",
  innbygging: "Home & Garden > Kitchen & Dining > Kitchen Appliances > Cooktops",
  data: "Electronics > Computers > Computer Accessories",
  belysning: "Home & Garden > Lighting > Lamps",
  elsykler: "Sporting Goods > Outdoor Recreation > Cycling > Bicycles > Electric Bicycles",
};

function mergeAdminProduct(ap: AdminProduct): Product | null {
  if (ap.hidden) return null;
  const base = STATIC_BY_SLUG.get(ap.handle);
  const rawVariants = Array.isArray(ap.variants) && ap.variants.length > 0 ? ap.variants : [];

  if (base) {
    const mergedVariants = rawVariants.length
      ? rawVariants.map((av, idx) => {
          const bv =
            base.variants.find((x) => x.sku === av.sku || x.id === av.id) ||
            base.variants[idx] ||
            base.variants[0];
          const priceNok =
            typeof av.price === "number" && av.price > 0
              ? Math.round(av.price / 100)
              : bv.price;
          const compareNok =
            bv.compareAtPrice !== null && bv.compareAtPrice > priceNok
              ? bv.compareAtPrice
              : typeof av.compareAt === "number" && av.compareAt > priceNok * 100
              ? Math.round(av.compareAt / 100)
              : null;
          const isAvail =
            av.available === false || (av.stock != null && av.stock <= 0)
              ? "out_of_stock"
              : "in_stock";
          return {
            ...bv,
            sku: av.sku || bv.sku,
            title:
              av.title && av.title !== "Default Title" ? av.title : bv.title,
            color:
              av.title && av.title !== "Default Title" ? av.title : bv.color,
            price: priceNok,
            compareAtPrice: compareNok,
            availability: isAvail as "in_stock" | "out_of_stock",
            image: av.image || bv.image || base.images.primary,
          };
        })
      : base.variants;

    const first = mergedVariants[0];
    const imgs =
      Array.isArray(ap.images) && ap.images.length > 0
        ? ap.images
        : base.images.gallery;
    const catCandidate = ap.collections?.[0];
    const category: ProductCategory =
      catCandidate && VALID_CATEGORY_SET.has(catCandidate)
        ? (catCandidate as ProductCategory)
        : base.category;
    const descFromHtml = ap.html ? plainText(ap.html, 5000) : "";
    const description =
      descFromHtml && descFromHtml !== plainText(base.description, 5000)
        ? descFromHtml
        : base.description;

    return {
      ...base,
      title: ap.title?.trim() || base.title,
      brand: ap.vendor?.trim() || base.brand,
      category,
      productType: ap.type?.trim() || base.productType,
      bulkyItem: ap.bulky !== undefined ? Boolean(ap.bulky) : base.bulkyItem,
      description,
      price: first.price,
      compareAtPrice: first.compareAtPrice,
      discountPercent:
        first.compareAtPrice && first.compareAtPrice > first.price
          ? Math.round(
              ((first.compareAtPrice - first.price) / first.compareAtPrice) *
                100
            )
          : 0,
      availability: mergedVariants.some((v) => v.availability === "in_stock")
        ? "in_stock"
        : "out_of_stock",
      images: {
        primary: imgs[0] || base.images.primary,
        gallery: imgs,
      },
      variants: mergedVariants,
    };
  }

  // Brand-new product created directly in /admin/products
  const catCandidate = ap.collections?.[0];
  const category: ProductCategory =
    catCandidate && VALID_CATEGORY_SET.has(catCandidate)
      ? (catCandidate as ProductCategory)
      : CATEGORIES[0].id;
  const imgs = Array.isArray(ap.images) && ap.images.length > 0 ? ap.images : [];
  if (imgs.length === 0) return null;

  const variants = (
    rawVariants.length
      ? rawVariants
      : [{ id: ap.handle, sku: ap.handle.toUpperCase(), title: "Standard", price: 0, available: true }]
  ).map((av, idx) => {
    const sku = (av.sku || av.id || `${ap.handle}-${idx + 1}`).toString();
    const priceNok = typeof av.price === "number" ? Math.round(av.price / 100) : 0;
    return {
      id: sku,
      sku,
      title: av.title && av.title !== "Default Title" ? av.title : "Standard",
      color: av.title && av.title !== "Default Title" ? av.title : "Standard",
      price: priceNok,
      compareAtPrice: null as number | null,
      availability: (av.available === false ? "out_of_stock" : "in_stock") as
        | "in_stock"
        | "out_of_stock",
      image: av.image || imgs[0],
    };
  });

  const first = variants[0];
  const desc = ap.html ? plainText(ap.html, 5000) : ap.title || "";
  return {
    id: first.sku,
    sku: first.sku,
    mpn: first.sku,
    slug: ap.handle,
    title: (ap.title || ap.handle).trim(),
    shortTagline: desc.slice(0, 145),
    description: desc,
    highlights: [],
    brand: (ap.vendor || "Renform").trim(),
    category,
    productType: ap.type || "Hjem & elektronikk",
    googleProductCategory: DEFAULT_GPC_BY_CAT[category],
    price: first.price,
    compareAtPrice: null,
    discountPercent: 0,
    color: first.color,
    bulkyItem: Boolean(ap.bulky),
    weightKg: ap.bulky ? 45 : 3,
    availability: variants.some((v) => v.availability === "in_stock")
      ? "in_stock"
      : "out_of_stock",
    condition: "new",
    identifierExists: false,
    featured: false,
    images: { primary: imgs[0], gallery: imgs },
    specifications: {},
    options: Array.isArray(ap.options) ? ap.options : [],
    variants,
  };
}

/**
 * Loads live catalog (static base + any edits/new/hidden/stock changes saved via /admin/products in Redis).
 * Safe to call when Redis is not yet connected (falls back seamlessly to base catalog).
 */
export async function getLiveProducts(): Promise<Product[]> {
  try {
    await ensureCatalog();
    const list = (allProducts || []) as unknown as AdminProduct[];
    if (list.length === 0) return PRODUCTS;
    return list
      .map(mergeAdminProduct)
      .filter((p): p is Product => p !== null);
  } catch {
    return PRODUCTS;
  }
}

export async function getLiveProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const list = await getLiveProducts();
  return list.find((p) => p.slug === slug);
}

export async function getLiveBrands(list?: Product[]): Promise<string[]> {
  const items = list ?? (await getLiveProducts());
  return Array.from(new Set(items.map((p) => p.brand))).sort((a, b) =>
    a.localeCompare(b, "nb-NO")
  );
}
