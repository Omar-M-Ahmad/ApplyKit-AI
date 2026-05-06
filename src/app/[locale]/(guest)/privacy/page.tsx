/**
 * Privacy Page
 *
 * Purpose:
 * - Explains the starter's current local-first data behavior.
 * - Sets the production responsibilities required before adding accounts or cloud storage.
 */
import type { Metadata } from "next";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { legalCopy } from "@/lib/content";
import { pick } from "@/lib/types";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "privacy");
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const copy = legalCopy.privacy;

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
