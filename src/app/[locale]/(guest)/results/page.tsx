/**
 * Results Page
 *
 * Purpose:
 * - Builds trust with realistic social proof, before/after comparisons, and a responsible disclaimer.
 * - Keeps metrics as demo content until production analytics or verified testimonials are connected.
 */
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ArrowRight, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link, type Locale } from "@/i18n/routing";
import { resultsCopy } from "@/lib/content";
import { isArabicLocale, pick } from "@/lib/types";
import { cn } from "@/lib/utils";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "results");
}

export default async function ResultsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Results");
  const common = await getTranslations("Common");

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mb-8 max-w-3xl">
        <Badge tone="primary"><TrendingUp className="h-3.5 w-3.5" /> {pick(locale, resultsCopy.badge)}</Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{t("subtitle")}</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {resultsCopy.stats.map((stat) => (
          <Card key={pick(locale, stat.label)} className="p-5">
            <p className="text-3xl font-extrabold text-primary">{stat.value}</p>
            <p className="mt-2 text-sm text-muted-foreground">{pick(locale, stat.label)}</p>
          </Card>
        ))}
      </section>

      <section className="my-10 grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">{t("before")}</h2>
          <div className="space-y-3">
            {resultsCopy.before.map((item) => (
              <div key={pick(locale, item)} className="flex items-center gap-3 rounded-lg bg-destructive/5 p-3 text-sm text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-destructive" /> {pick(locale, item)}
              </div>
            ))}
          </div>
        </Card>
        <Card className="border-primary bg-primary/5 p-6">
          <h2 className="mb-4 text-lg font-semibold">{t("after")}</h2>
          <div className="space-y-3">
            {resultsCopy.after.map((item) => (
              <div key={pick(locale, item)} className="flex items-center gap-3 rounded-lg bg-card p-3 text-sm">
                <CheckCircle2 className="h-4 w-4 text-success" /> {pick(locale, item)}
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {resultsCopy.testimonials.map((item) => (
          <Card key={item.name} className="p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{item.name.slice(0, 2)}</div>
              <div>
                <h3 className="text-sm font-semibold">{item.name}</h3>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-muted-foreground">“{pick(locale, item.quote)}”</p>
            <Badge tone="success" className="mt-4"><Users className="h-3.5 w-3.5" /> {pick(locale, item.result)}</Badge>
          </Card>
        ))}
      </section>

      <Card className="my-10 border-warning/40 bg-warning/5 p-5 text-sm leading-6 text-muted-foreground">
        {t("trustNote")}
      </Card>

      <section className="rounded-[28px] bg-[#071A33] p-8 text-white sm:p-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-bold">{t("cta")}</h2>
            <p className="mt-2 text-sm text-white/70">{pick(locale, resultsCopy.ctaBody)}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/studio" locale={locale} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {common("openStudio")} <ArrowRight className={cn("h-4 w-4", isArabicLocale(locale) && "rotate-180")} />
            </Link>
            <Link href="/templates" locale={locale} className="inline-flex h-11 items-center rounded-lg bg-white/10 px-5 text-sm font-medium text-white hover:bg-white/15">{common("browseTemplates")}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
