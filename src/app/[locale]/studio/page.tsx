/**
 * AI Studio Page
 *
 * Purpose:
 * - Hosts the guided CV interview, contextual AI chat, live preview, ATS review, and export actions.
 * - Keeps the two-column workspace layout stable across LTR and RTL locales.
 */
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";

export default async function StudioPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  return (
    <main className="bg-background">
      <StudioWorkspace locale={locale} />
    </main>
  );
}
