/**
 * Landing Page
 *
 * Purpose:
 * - Presents ApplyKit AI as a bilingual AI career workspace.
 * - Sends users to the Studio or Templates pages without exposing technical documentation in the UI.
 *
 * Notes:
 * - Static bilingual copy is centralized in src/lib/content.ts.
 * - Page-level text from next-intl stays in messages/{locale}.json.
 */
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { ArrowRight, CheckCircle2, FileText, Linkedin, Mail, Shield, Sparkles, Target, Wand2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductMockup } from "@/components/landing/product-mockup";
import { Link, type Locale } from "@/i18n/routing";
import { faqItems, landingBadge, landingFeatures, landingFinalCtaBody, landingProblemCards, landingProblemIntro, landingSteps, landingTrustItems, templates } from "@/lib/content";
import { isArabicLocale, pick } from "@/lib/types";
import { cn } from "@/lib/utils";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "home");
}

export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Landing");
  const common = await getTranslations("Common");
  const problemIcons = [FileText, Target, Shield, Mail];
  const featureIcons = [Sparkles, FileText, Linkedin, Mail, Shield, Wand2];

  return (
    <main>
      <section className="grid-bg border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="space-y-6">
              <Badge tone="primary"><Sparkles className="h-3.5 w-3.5" /> {pick(locale, landingBadge)}</Badge>
              <div className="space-y-4">
                <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-[3.4rem]">
                  {t("headline")}
                </h1>
                <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">{t("subheadline")}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/studio" locale={locale} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
                  {common("startInterview")} <ArrowRight className={cn("h-4 w-4", isArabicLocale(locale) && "rotate-180")} />
                </Link>
                <Link href="/templates" locale={locale} className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-medium transition hover:bg-secondary">
                  {common("viewTemplates")}
                </Link>
              </div>
              <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {landingTrustItems.map((item) => (
                  <div key={pick(locale, item)} className="rounded-xl border border-border bg-card p-3 text-xs font-medium text-muted-foreground">
                    <CheckCircle2 className="mb-2 h-4 w-4 text-success" />
                    {pick(locale, item)}
                  </div>
                ))}
              </div>
            </div>
            <ProductMockup locale={locale} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t("problemTitle")}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{pick(locale, landingProblemIntro)}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {landingProblemCards.map((card, index) => {
            const Icon = problemIcons[index];
            return (
              <Card key={pick(locale, card.title)} className="p-5">
                <Icon className="mb-4 h-5 w-5 text-primary" />
                <h3 className="font-semibold">{pick(locale, card.title)}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, card.body)}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-card/55">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight">{t("solutionTitle")}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {landingFeatures.map((feature, index) => {
              const Icon = featureIcons[index];
              return (
                <Card key={pick(locale, feature.title)}>
                  <CardHeader>
                    <Icon className="h-5 w-5 text-primary" />
                    <CardTitle>{pick(locale, feature.title)}</CardTitle>
                    <CardDescription>{pick(locale, feature.body)}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {landingSteps.map((step, index) => (
            <Card key={pick(locale, step.title)} className="p-5">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</div>
              <h3 className="font-semibold">{pick(locale, step.title)}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, step.body)}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/55">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight">{t("templatesTitle")}</h2>
            <Link href="/templates" locale={locale} className="text-sm font-medium text-primary hover:underline">{common("browseTemplates")}</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {templates.slice(0, 3).map((template) => (
              <Card key={template.id} className="p-4">
                <div className="mb-4 h-44 rounded-lg border border-border bg-background p-4">
                  <div className="mb-3 h-4 w-28 rounded bg-primary/30" />
                  <div className="space-y-2">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                    <div className="h-2 w-2/3 rounded bg-muted" />
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <div className="h-16 rounded bg-[#071A33]" />
                    <div className="col-span-2 space-y-2">
                      <div className="h-2 rounded bg-muted" />
                      <div className="h-2 rounded bg-muted" />
                      <div className="h-2 w-3/4 rounded bg-muted" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{pick(locale, template.name)}</h3>
                    <p className="text-xs text-muted-foreground">{template.tags.join(" • ")}</p>
                  </div>
                  <Button size="sm" variant="secondary">{common("useTemplate")}</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[28px] bg-[#071A33] p-8 text-white sm:p-10 lg:p-12">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl font-bold">{t("finalCta")}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">{pick(locale, landingFinalCtaBody)}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/studio" locale={locale} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">{common("startInterview")}</Link>
              <Link href="/templates" locale={locale} className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-5 text-sm font-medium text-white transition hover:bg-white/15">{common("viewTemplates")}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <h2 className="mb-5 text-2xl font-bold tracking-tight">{t("faqTitle")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {faqItems.slice(0, 4).map((item) => (
            <Card key={pick(locale, item.q)} className="p-5">
              <h3 className="font-semibold">{pick(locale, item.q)}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, item.a)}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
