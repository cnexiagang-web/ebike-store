import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/data/products";
import { getLiveBrands, getLiveProducts } from "@/data/live-catalog";
import { STORE_CONFIG } from "@/config/store";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = STORE_CONFIG.siteUrl;
  const now = new Date();
  const products = await getLiveProducts();
  const brands = await getLiveBrands(products);

  const staticRoutes = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/shipping-policy",
    "/return-policy",
    "/payment-policy",
    "/privacy-policy",
    "/terms-of-service",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.7,
  }));

  const categoryRoutes = CATEGORIES.filter((cat) =>
    products.some((p) => p.category === cat.id)
  ).map((cat) => ({
    url: `${baseUrl}/shop?category=${encodeURIComponent(cat.id)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.88,
  }));

  const brandRoutes = brands.map((brand) => ({
    url: `${baseUrl}/shop?brand=${encodeURIComponent(brand)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...brandRoutes, ...productRoutes];
}
