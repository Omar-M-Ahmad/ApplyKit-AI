/**
 * Job Match Page
 *
 * Purpose:
 * - Captures target job details separately from the main Studio writing flow.
 * - Runs a focused comparison between the active resume version and the job description.
 */
import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "studio");
}

export default async function JobMatchPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <StudioWorkspace locale={locale} view="job" />;
}
