/**
 * Terms Page
 *
 * Purpose:
 * - Sets responsible expectations for AI-assisted resume output.
 * - Avoids promising interviews, hiring, or guaranteed outcomes.
 */
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { legalCopy } from "@/lib/content";
import { buildPageMetadata } from "@/lib/seo";
import { pick } from "@/lib/types";
import type { Metadata } from "next";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "terms");
}

export default async function TermsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const copy = legalCopy.terms;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Card className="p-6">
        <p className="mb-2 text-sm font-semibold text-primary">{pick(locale, copy.eyebrow)}</p>
        <h1 className="text-3xl font-extrabold">{pick(locale, copy.title)}</h1>
        <div className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
          {copy.paragraphs.map((paragraph) => <p key={pick(locale, paragraph)}>{pick(locale, paragraph)}</p>)}
        </div>
      </Card>
    </main>
  );
}
