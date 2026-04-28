// Page documentation: AI Studio is the main workspace for guided CV generation, AI chat, live preview, ATS review, and export.
import { getTranslations } from "next-intl/server";
import { PageDoc } from "@/components/ui/page-doc";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";

export default async function StudioPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Studio");

  return (
    <main className="bg-background">
      <div className="mx-auto max-w-375 px-4 pt-6 sm:px-6 lg:px-8">
        <PageDoc goal={t("docGoal")} features={t("docFeatures")} />
      </div>
      <StudioWorkspace locale={locale} />
    </main>
  );
}
