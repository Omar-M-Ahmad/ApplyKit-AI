/**
 * Billing Page
 *
 * Purpose:
 * - Shows the signed-in user's current plan, role, and monthly usage.
 * - Provides Stripe Checkout and Billing Portal entry points when billing env vars are configured.
 * - Keeps billing separate from the public pricing page for clearer permissions and UX.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CreditCard, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link, type Locale } from "@/i18n/routing";
import { billingCopy, dashboardCopy, planCopy } from "@/lib/copy";
import { formatPlanLimit, getPlanDefinition } from "@/lib/plans";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql, isDatabaseConfigured } from "@/lib/server/db";
import { ensureDatabaseSchema } from "@/lib/server/schema";
import { getMonthlyUsage } from "@/lib/server/usage";
import { pick } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "billing");
}

export default async function BillingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/auth`);
  }

  const plan = getPlanDefinition(user.plan);
  const usage = await getMonthlyUsage(user.id);
  const resumeVersions = await getResumeVersionCount(user.id);
  const isBillingConfigured = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_PRO_ID);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end">
        <div>
          <Badge tone="primary"><CreditCard className="h-3.5 w-3.5" /> {pick(locale, billingCopy.eyebrow)}</Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{pick(locale, billingCopy.title)}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{pick(locale, billingCopy.subtitle)}</p>
          {!isBillingConfigured && <p className="mt-4 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">{pick(locale, billingCopy.notConfigured)}</p>}
        </div>
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">{pick(locale, planCopy.currentPlan)}</p>
              <h2 className="mt-1 text-2xl font-extrabold">{pick(locale, plan.name)}</h2>
              <p className="mt-2 text-xs text-muted-foreground">{pick(locale, billingCopy.role)}: {user.role}</p>
            </div>
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <a href={`/api/billing/checkout?plan=pro&locale=${locale}`} className="focus-ring inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
              {pick(locale, billingCopy.upgradePro)}
            </a>
            <a href={`/api/billing/portal?locale=${locale}`} className="focus-ring inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-medium transition hover:bg-secondary">
              {pick(locale, billingCopy.manageBilling)}
            </a>
          </div>
        </Card>
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-3">
        <UsageCard label={pick(locale, planCopy.resumeVersions)} used={resumeVersions} limit={plan.maxResumeVersions} locale={locale} />
        <UsageCard label={pick(locale, planCopy.aiJobAnalyses)} used={usage.aiJobAnalysesThisMonth} limit={plan.maxAiJobAnalysesPerMonth} locale={locale} />
        <UsageCard label={pick(locale, planCopy.pdfExports)} used={usage.pdfExportsThisMonth} limit={plan.maxPdfExportsPerMonth} locale={locale} />
      </section>

      <Card className="mt-8 grid gap-4 p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold">{pick(locale, billingCopy.serverLimits)}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{pick(locale, billingCopy.serverLimitsBody)}</p>
        </div>
        <Link href="/pricing" locale={locale} className="focus-ring inline-flex h-10 items-center justify-center rounded-lg bg-secondary px-4 text-sm font-medium transition hover:bg-accent">
          {pick(locale, dashboardCopy.upgrade)}
        </Link>
      </Card>
    </main>
  );
}

async function getResumeVersionCount(userId: string) {
  if (!isDatabaseConfigured()) return 0;
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = (await sql`select count(*)::int as count from resume_versions where user_id = ${userId}`) as Array<{ count: number }>;
  return Number(rows[0]?.count) || 0;
}

function UsageCard({ label, used, limit, locale }: { label: string; used: number; limit: number | null; locale: Locale }) {
  const unlimited = limit === null;
  const progress = unlimited ? 100 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
        <h2 className="font-semibold">{label}</h2>
        <span className="text-muted-foreground">{unlimited ? pick(locale, dashboardCopy.unlimited) : `${used}/${formatPlanLimit(limit)}`}</span>
      </div>
      <Progress value={progress} />
    </Card>
  );
}
