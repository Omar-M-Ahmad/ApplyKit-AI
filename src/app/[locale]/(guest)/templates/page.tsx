/**
 * Templates Page
 *
 * Purpose:
 * - Helps users choose the right resume structure before generating content.
 * - Separates page-level copy from reusable template card behavior.
 */
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TemplatesGrid } from "@/components/templates/templates-grid";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "templates");
}

export default async function TemplatesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Templates");
  const common = await getTranslations("Common");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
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
