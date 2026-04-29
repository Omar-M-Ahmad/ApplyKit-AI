/**
 * AI Studio Page
 *
 * Purpose:
 * - Hosts the guided CV interview, contextual AI chat, live preview, ATS review, and export actions.
 * - Keeps the two-column workspace layout stable across LTR and RTL locales.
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

  return (
    <main className="bg-background">
      <StudioWorkspace locale={locale} />
    </main>
  );
}
