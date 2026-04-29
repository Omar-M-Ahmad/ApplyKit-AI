import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getSiteUrl, pageSeo } from "@/lib/seo";

const sitemapExcludedPaths = new Set(["/auth", "/dashboard", "/billing"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();
  const pages = Object.values(pageSeo).filter((page) => !sitemapExcludedPaths.has(page.path));

  return routing.locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${baseUrl}/${locale}${page.path}`,
      lastModified: now,
      changeFrequency: page.path === "" ? "daily" as const : "weekly" as const,
      priority: page.path === "" ? 1 : page.path === "/studio" ? 0.95 : 0.8
    }))
  );
}
