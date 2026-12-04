import type { MetadataRoute } from "next";
import { STORE_CONFIG } from "@/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: ["Googlebot", "Storebot-Google", "*"],
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
    ],
    sitemap: `${STORE_CONFIG.siteUrl}/sitemap.xml`,
  };
}
