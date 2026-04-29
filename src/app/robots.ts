import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/en/auth", "/ar/auth", "/en/dashboard", "/ar/dashboard", "/en/billing", "/ar/billing"]
      }
    ],
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
