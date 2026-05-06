/**
 * FAQ Page
 *
 * Purpose:
 * - Answers core product objections around ATS, privacy, export, bilingual support, and job tailoring.
 * - Presents questions as a trust-building knowledge page instead of a plain grid of cards.
 * - Keeps FAQ content centralized in src/lib/content.ts.
 */
import type { Metadata } from "next";
import { CheckCircle2, HelpCircle, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { faqItems, faqPageHighlights } from "@/lib/content";
import { pick } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "faq");
}

export default async function FAQPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations("FAQ");

  return (
    <main>
      <section className="border-b border-border bg-card/55">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:py-16">
          <div>
            <Badge tone="primary"><HelpCircle className="h-3.5 w-3.5" /> FAQ</Badge>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">{t("title")}</h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">{t("subtitle")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:self-end">
            {faqPageHighlights.map((item, index) => (
              <Card key={pick(locale, item.title)} className="p-5">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  {index === 0 ? <ShieldCheck className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                </div>
                <h2 className="text-sm font-bold">{pick(locale, item.title)}</h2>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">{pick(locale, item.body)}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2">
          {faqItems.map((item, index) => (
            <Card key={pick(locale, item.q)} className="group overflow-hidden p-0 transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg">
              <div className="flex items-start gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-sm font-extrabold text-primary">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div>
                  <Badge>{pick(locale, item.category)}</Badge>
                  <h2 className="mt-3 text-base font-bold leading-7">{pick(locale, item.q)}</h2>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{pick(locale, item.a)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
