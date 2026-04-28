// Page documentation: FAQ page answers core product objections around bilingual support, ATS, export, privacy, and job tailoring.
import { HelpCircle } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageDoc } from "@/components/ui/page-doc";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { faqItems } from "@/lib/content";
import { pick } from "@/lib/types";

export default async function FAQPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("FAQ");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PageDoc goal={t("docGoal")} features={t("docFeatures")} />
      <section className="mb-8 text-center">
        <Badge tone="primary"><HelpCircle className="h-3.5 w-3.5" /> FAQ</Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{t("subtitle")}</p>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        {faqItems.map((item) => (
          <Card key={pick(locale, item.q)} className="p-5">
            <h2 className="text-base font-semibold">{pick(locale, item.q)}</h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{pick(locale, item.a)}</p>
          </Card>
        ))}
      </div>
    </main>
  );
}
