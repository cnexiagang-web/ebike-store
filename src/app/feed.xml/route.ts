import { getLiveProducts } from "@/data/live-catalog";
import { formatFeedPrice, STORE_CONFIG } from "@/config/store";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function cleanDescription(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, 4900);
}

export async function GET() {
  const baseUrl = STORE_CONFIG.siteUrl;
  const products = await getLiveProducts();

  const toAbs = (img: string) =>
    img.startsWith("http") ? img : `${baseUrl}${img}`;

  const itemsXml = products
    .flatMap((product) => {
      const isMultiVariant = product.variants.length > 1;

      return product.variants.map((variant) => {
        const productLink = isMultiVariant
          ? `${baseUrl}/products/${product.slug}?variant=${encodeURIComponent(
              variant.sku
            )}`
          : `${baseUrl}/products/${product.slug}`;

        const itemTitle =
          isMultiVariant && variant.title && variant.title !== "Standard"
            ? `${product.title} – ${variant.title}`
            : product.title;

        const primaryImagePath = variant.image || product.images.primary;
        const primaryImage = toAbs(primaryImagePath);

        // Google Merchant Center allows up to 10 additional_image_link entries per item
        const additionalImages = product.images.gallery
          .filter((img) => img !== primaryImagePath)
          .slice(0, 10)
          .map(
            (img) =>
              `      <g:additional_image_link>${escapeXml(
                toAbs(img)
              )}</g:additional_image_link>`
          )
          .join("\n");

        const hasSale =
          variant.compareAtPrice !== null &&
          variant.compareAtPrice > variant.price;

        const priceXml = hasSale
          ? `      <g:price>${escapeXml(
              formatFeedPrice(variant.compareAtPrice as number)
            )}</g:price>
      <g:sale_price>${escapeXml(formatFeedPrice(variant.price))}</g:sale_price>`
          : `      <g:price>${escapeXml(formatFeedPrice(variant.price))}</g:price>`;

        const itemGroupXml = isMultiVariant
          ? `\n      <g:item_group_id>${escapeXml(product.sku)}</g:item_group_id>`
          : "";

        const colorValue = variant.color || product.color || "Standard";
        const shippingService = product.bulkyItem
          ? "Stykkgods / hjemlevering (Norge)"
          : "Standard levering (Norge)";

        return `    <item>
      <g:id>${escapeXml(variant.sku)}</g:id>${itemGroupXml}
      <g:title>${escapeXml(itemTitle.slice(0, 150))}</g:title>
      <g:description>${escapeXml(
        cleanDescription(product.description)
      )}</g:description>
      <g:link>${escapeXml(productLink)}</g:link>
      <g:image_link>${escapeXml(primaryImage)}</g:image_link>${
          additionalImages ? `\n${additionalImages}` : ""
        }
      <g:availability>${escapeXml(variant.availability)}</g:availability>
${priceXml}
      <g:condition>${escapeXml(product.condition)}</g:condition>
      <g:brand>${escapeXml(product.brand)}</g:brand>
      <g:mpn>${escapeXml(variant.sku)}</g:mpn>
      <g:identifier_exists>${
        product.identifierExists ? "yes" : "no"
      }</g:identifier_exists>
      <g:color>${escapeXml(colorValue)}</g:color>
      <g:google_product_category>${escapeXml(
        product.googleProductCategory
      )}</g:google_product_category>
      <g:product_type>${escapeXml(product.productType)}</g:product_type>
      <g:shipping_weight>${product.weightKg} kg</g:shipping_weight>
      <g:shipping>
        <g:country>${escapeXml(
          STORE_CONFIG.businessAddress.countryCode
        )}</g:country>
        <g:service>${escapeXml(shippingService)}</g:service>
        <g:price>${escapeXml(
          formatFeedPrice(STORE_CONFIG.shipping.shippingRate)
        )}</g:price>
      </g:shipping>
    </item>`;
      });
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(STORE_CONFIG.brandName)} – Produktfeed (Norge)</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(
      `Hvitevarer, kjøkkenmaskiner, smarthus og elektronikk fra ${STORE_CONFIG.brandName} i Norge.`
    )}</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
