/**
 * AI Studio Page
 *
 * Purpose:
 * - Keeps the main Studio focused on a split writing/chat workspace and live output preview.
 * - Relies on the authenticated app layout for access control.
 */
import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "studio");
}

export default async function StudioPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <StudioWorkspace locale={locale} />;
}
