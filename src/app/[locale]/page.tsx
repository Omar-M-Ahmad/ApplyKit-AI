/**
 * Landing Page
 *
 * Purpose:
 * - Positions ApplyKit AI as an AI-powered job application system, not a generic resume builder.
 * - Preserves the hero direction while making the lower-page UX clearer, faster, and more conversion-focused.
 * - Keeps public pages independent from database-heavy workflows except for lightweight auth-aware CTA routing.
 */
import { ProductMockup } from "@/components/landing/product-mockup";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, type Locale } from "@/i18n/routing";
import {
  faqItems,
  landingBadge,
  landingComparisonRows,
  landingFeatures,
  landingFinalCtaBody,
  landingOutcomeMetrics,
  landingProblemCards,
  landingProblemIntro,
  landingSteps,
  landingTrustItems,
  landingWorkflowCards,
  templates
} from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";
import { isArabicLocale, pick } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ArrowRight, CheckCircle2, ClipboardCheck, FileText, Gauge, Linkedin, Mail, Shield, Sparkles, Target, Wand2 } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "home");
}

export default async function LandingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();
  const t = await getTranslations("Landing");
  const common = await getTranslations("Common");
  const startHref = user ? "/studio" : "/auth";
  const problemIcons = [FileText, Target, Shield, Mail];
  const featureIcons = [Sparkles, FileText, Linkedin, Mail, Shield, Wand2];
  const workflowIcons = [Target, Gauge, Wand2, ClipboardCheck];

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
                <Link href={startHref} locale={locale} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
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

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-3">
          {landingOutcomeMetrics.map((item) => (
            <Card key={pick(locale, item.label)} className="overflow-hidden p-5 shadow-sm">
              <p className="text-2xl font-extrabold tracking-tight text-primary">{pick(locale, item.value)}</p>
              <h2 className="mt-3 text-base font-bold">{pick(locale, item.label)}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, item.body)}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/55">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <Badge tone="warning">ATS + UX</Badge>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight">{t("problemTitle")}</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">{pick(locale, landingProblemIntro)}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {landingProblemCards.map((card, index) => {
                const Icon = problemIcons[index];
                return (
                  <Card key={pick(locale, card.title)} className="group p-5 transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">{pick(locale, card.title)}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, card.body)}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <Badge tone="primary"><Sparkles className="h-3.5 w-3.5" /> Workflow</Badge>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight">{t("solutionTitle")}</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{pick(locale, landingFinalCtaBody)}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {landingWorkflowCards.map((card, index) => {
            const Icon = workflowIcons[index];
            return (
              <Card key={pick(locale, card.title)} className="relative overflow-hidden p-5">
                <div className="absolute -top-10 inset-e-0 h-24 w-24 rounded-full bg-primary/10 blur-2xl" />
                <p className="text-xs font-bold uppercase tracking-wide text-primary">{pick(locale, card.eyebrow)}</p>
                <Icon className="mt-4 h-5 w-5 text-primary" />
                <h3 className="mt-4 font-semibold">{pick(locale, card.title)}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, card.body)}</p>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-card/55">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">{t("howTitle")}</h2>
            <div className="mt-6 grid gap-4">
              {landingSteps.map((step, index) => (
                <Card key={pick(locale, step.title)} className="flex gap-4 p-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{index + 1}</div>
                  <div>
                    <h3 className="font-semibold">{pick(locale, step.title)}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, step.body)}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            <div className="bg-[#071A33] p-6 text-white">
              <Badge className="bg-white/10 text-white">Before / After</Badge>
              <h3 className="mt-4 text-2xl font-bold">Clear improvement, not vague AI output.</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">Every recommendation should show why the application became stronger.</p>
            </div>
            <div className="divide-y divide-border">
              {landingComparisonRows.map((row) => (
                <div key={pick(locale, row.weak)} className="grid gap-3 p-5 sm:grid-cols-2">
                  <div className="rounded-xl bg-destructive/5 p-4 text-sm leading-6 text-muted-foreground">{pick(locale, row.weak)}</div>
                  <div className="rounded-xl bg-success/10 p-4 text-sm font-medium leading-6 text-foreground">{pick(locale, row.strong)}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">{t("templatesTitle")}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t("templatesSubtitle")}</p>
          </div>
          <Link href="/templates" locale={locale} className="text-sm font-medium text-primary hover:underline">{common("browseTemplates")}</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {templates.slice(0, 3).map((template) => (
            <Card key={template.id} className="group overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-xl">
              <div className="h-52 border-b border-border bg-background p-4">
                <div className="h-full rounded-xl border border-border bg-card p-4 shadow-sm transition group-hover:scale-[1.02]">
                  <div className="mb-4 h-4 w-32 rounded-full bg-primary/30" />
                  <div className="space-y-2">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                    <div className="h-2 w-2/3 rounded bg-muted" />
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    <div className="h-20 rounded-xl bg-[#071A33]" />
                    <div className="col-span-2 space-y-2">
                      <div className="h-2 rounded bg-muted" />
                      <div className="h-2 rounded bg-muted" />
                      <div className="h-2 w-3/4 rounded bg-muted" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{pick(locale, template.name)}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">{template.tags.join(" • ")}</p>
                  </div>
                  <Button size="sm" variant="secondary">{common("useTemplate")}</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card/55">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="mb-6 text-3xl font-extrabold tracking-tight">{t("solutionFeaturesTitle")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {landingFeatures.map((feature, index) => {
              const Icon = featureIcons[index];
              return (
                <Card key={pick(locale, feature.title)} className="transition hover:border-primary/35 hover:shadow-lg">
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

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-[28px] bg-[#071A33] p-8 text-white sm:p-10 lg:p-12">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-2xl font-bold">{t("finalCta")}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">{pick(locale, landingFinalCtaBody)}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={startHref} locale={locale} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">{common("startInterview")}</Link>
              <Link href="/templates" locale={locale} className="inline-flex h-11 items-center justify-center rounded-lg bg-white/10 px-5 text-sm font-medium text-white transition hover:bg-white/15">{common("viewTemplates")}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">{t("faqTitle")}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t("faqSubtitle")}</p>
          </div>
          <Link href="/faq" locale={locale} className="text-sm font-medium text-primary hover:underline">FAQ</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {faqItems.slice(0, 4).map((item) => (
            <Card key={pick(locale, item.q)} className="p-5">
              <Badge>{pick(locale, item.category)}</Badge>
              <h3 className="mt-3 font-semibold">{pick(locale, item.q)}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, item.a)}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
