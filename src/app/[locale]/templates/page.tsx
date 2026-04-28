/**
 * Templates Page
 *
 * Purpose:
 * - Helps users choose the right resume structure before generating content.
 * - Separates page-level copy from reusable template card behavior.
 */
import { getTranslations } from "next-intl/server";
import { PageDoc } from "@/components/ui/page-doc";
import { TemplatesGrid } from "@/components/templates/templates-grid";
import type { Locale } from "@/i18n/routing";

export default async function TemplatesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Templates");
  const common = await getTranslations("Common");

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* <PageDoc goal={t("docGoal")} features={t("docFeatures")} /> */}
      <section className="mb-8 max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{t("subtitle")}</p>
      </section>
      <TemplatesGrid
        locale={locale}
        useLabel={common("useTemplate")}
        previewLabel={common("preview")}
        selectedLabel={common("selected")}
        atsLabel={common("atsReady")}
        pdfLabel={common("pdfReady")}
        rtlLabel={common("rtlReady")}
      />
    </main>
  );
}
