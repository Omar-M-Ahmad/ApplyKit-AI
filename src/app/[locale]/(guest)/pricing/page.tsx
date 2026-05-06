/**
 * Pricing Page
 *
 * Purpose:
 * - Presents the commercial packaging for ApplyKit AI without adding payment logic yet.
 * - Keeps the product offer aligned with resume versions, ATS matching, LinkedIn, cover letters, and PDF export.
 *
 * Notes:
 * - Pricing copy is centralized in src/lib/content.ts.
 * - This page is safe for MVP validation before adding billing, auth, or database-backed plans.
 */
import type { Metadata } from "next";
import { CheckCircle2, Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link, type Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { pricingPageCopy, pricingPlans } from "@/lib/content";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "pricing");
}

export default async function PricingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("Pricing");

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl text-center">
        <Badge tone="primary"><Sparkles className="h-3.5 w-3.5" /> {t("badge")}</Badge>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{t("subtitle")}</p>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{pick(locale, pricingPageCopy.intro)}</p>
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-3">
        {pricingPlans.map((plan) => {
          const ctaKey = plan.ctaKey as "startFree" | "choosePro" | "contactSales";
          const cta = t(ctaKey);

          return (
            <Card key={plan.id} className={cn("relative flex flex-col p-6", plan.highlighted && "border-primary shadow-lg shadow-primary/10")}>
              {plan.highlighted && <Badge tone="primary" className="absolute end-5 top-5">{t("recommended")}</Badge>}
              <h2 className="text-xl font-bold">{pick(locale, plan.name)}</h2>
              <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">{pick(locale, plan.description)}</p>
              <div className="mt-5 flex items-end gap-1">
                <span className="text-4xl font-extrabold tracking-tight">{plan.price}</span>
                {plan.price !== "$0" && <span className="pb-1 text-sm text-muted-foreground">{t("monthly")}</span>}
              </div>
              <ul className="mt-6 flex-1 space-y-3 text-sm leading-6">
                {plan.features.map((feature) => (
                  <li key={pick(locale, feature)} className="flex gap-2 text-muted-foreground">
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" />
                    <span>{pick(locale, feature)}</span>
                  </li>
                ))}
              </ul>
              {plan.id === "free" ? (
                <Link
                  href="/studio"
                  locale={locale}
                  className={cn(
                    "focus-ring mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition",
                    plan.highlighted ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary text-secondary-foreground hover:bg-accent"
                  )}
                >
                  {cta}
                </Link>
              ) : (
                <a
                  href={`/api/billing/checkout?plan=${plan.id}&locale=${locale}`}
                  className={cn(
                    "focus-ring mt-6 inline-flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition",
                    plan.highlighted ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary text-secondary-foreground hover:bg-accent"
                  )}
                >
                  {cta}
                </a>
              )}
            </Card>
          );
        })}
      </section>

      <section className="mt-10 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="text-lg font-bold">{t("comparisonTitle")}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {pricingPageCopy.customerPriorities.map((item) => (
              <div key={pick(locale, item)} className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                <CheckCircle2 className="mb-2 h-4 w-4 text-primary" />
                {pick(locale, item)}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold">{t("faqTitle")}</h2>
          <div className="mt-5 space-y-4">
            {pricingPageCopy.faqs.map((item) => (
              <div key={pick(locale, item.q)}>
                <h3 className="text-sm font-semibold">{pick(locale, item.q)}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{pick(locale, item.a)}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </main>
  );
}
