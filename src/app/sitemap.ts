import type { MetadataRoute } from "next";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export const dynamic = "force-static";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://seriesclothing.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/shop",
    "/collections/series-essentials",
    "/collections/meme-series",
    "/collections/quotes-series",
    "/collections/women",
    "/collections/hoodies",
    "/collections/winter-drops",
    "/collections/go-fit-series",
    "/contact",
    "/returns",
    "/shipping",
    "/privacy",
    "/faqs",
    "/legal",
    "/account",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const productRoutes = CATALOG_PRODUCTS.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p.isFeatured ? 0.9 : 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
