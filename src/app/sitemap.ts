import type { MetadataRoute } from "next";

const routes = ["", "/studio", "/templates", "/dashboard", "/pricing", "/auth", "/results", "/faq", "/privacy", "/terms"];
const locales = ["en", "ar"];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const now = new Date();

  return locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8
    }))
  );
}
