/**
 * Resume Versions Page
 *
 * Purpose:
 * - Gives users a dedicated place to create, duplicate, delete, and continue generated resume versions.
 * - Keeps version management out of the main Studio screen to reduce UI clutter.
 */
import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "studio");
}

export default async function VersionsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <StudioWorkspace locale={locale} view="versions" />;
}
