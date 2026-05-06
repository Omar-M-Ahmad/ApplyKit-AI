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
import { CheckCircle2, CreditCard, KeyRound, ShieldCheck, Sparkles, Webhook, XCircle } from "lucide-react";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link, type Locale } from "@/i18n/routing";
import { billingCopy, dashboardCopy, planCopy, stripeSetupCopy } from "@/lib/copy";
import { formatPlanLimit, getPlanDefinition } from "@/lib/plans";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql, isDatabaseConfigured } from "@/lib/server/db";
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
  const usage = await getMonthlyUsage(user.id).catch(() => ({ aiJobAnalysesThisMonth: 0, pdfExportsThisMonth: 0 }));
  const resumeVersions = await getResumeVersionCount(user.id).catch(() => 0);
  const billingConfig = {
    secretKey: Boolean(process.env.STRIPE_SECRET_KEY),
    proPrice: Boolean(process.env.STRIPE_PRICE_PRO_ID),
    teamPrice: Boolean(process.env.STRIPE_PRICE_TEAM_ID),
    webhookSecret: Boolean(process.env.STRIPE_WEBHOOK_SECRET)
  };
  const isBillingConfigured = billingConfig.secretKey && billingConfig.proPrice;

  return (
    <AppSidebarShell locale={locale}>
      <div className="space-y-8">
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

      <StripeSetupGuide locale={locale} config={billingConfig} />
      </div>
    </AppSidebarShell>
  );
}

async function getResumeVersionCount(userId: string) {
  if (!isDatabaseConfigured()) return 0;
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

function StripeSetupGuide({ locale, config }: { locale: Locale; config: { secretKey: boolean; proPrice: boolean; teamPrice: boolean; webhookSecret: boolean } }) {
  const rows = [
    { key: "STRIPE_SECRET_KEY", label: pick(locale, stripeSetupCopy.secretKey), value: config.secretKey, icon: KeyRound, help: pick(locale, stripeSetupCopy.secretPath) },
    { key: "STRIPE_PRICE_PRO_ID", label: pick(locale, stripeSetupCopy.proPrice), value: config.proPrice, icon: CreditCard, help: pick(locale, stripeSetupCopy.pricePath) },
    { key: "STRIPE_PRICE_TEAM_ID", label: pick(locale, stripeSetupCopy.teamPrice), value: config.teamPrice, icon: CreditCard, help: pick(locale, stripeSetupCopy.pricePath) },
    { key: "STRIPE_WEBHOOK_SECRET", label: pick(locale, stripeSetupCopy.webhookSecret), value: config.webhookSecret, icon: Webhook, help: pick(locale, stripeSetupCopy.webhookPath) }
  ];

  return (
    <Card className="mt-8 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <Badge tone="primary"><KeyRound className="h-3.5 w-3.5" /> {pick(locale, stripeSetupCopy.title)}</Badge>
          <h2 className="mt-3 text-xl font-bold">{pick(locale, stripeSetupCopy.stepsTitle)}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{pick(locale, stripeSetupCopy.subtitle)}</p>
        </div>
        <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs leading-5 text-warning md:max-w-sm">{pick(locale, stripeSetupCopy.sandboxNote)}</p>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.key} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="h-4 w-4" /></span>
                  <div>
                    <p className="font-mono text-xs font-semibold text-foreground">{row.key}</p>
                    <p className="mt-1 text-sm font-semibold">{row.label}</p>
                  </div>
                </div>
                <Badge tone={row.value ? "success" : "warning"}>
                  {row.value ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {row.value ? pick(locale, stripeSetupCopy.configured) : pick(locale, stripeSetupCopy.missing)}
                </Badge>
              </div>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">{row.help}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background p-4">
          <h3 className="text-sm font-semibold">{pick(locale, stripeSetupCopy.localCommand)}</h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-secondary p-3 text-xs text-muted-foreground"><code>{`stripe listen --forward-to localhost:3000/api/billing/webhook`}</code></pre>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <h3 className="text-sm font-semibold">{pick(locale, stripeSetupCopy.envTitle)}</h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-secondary p-3 text-xs text-muted-foreground"><code>{`STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PRICE_PRO_ID="price_..."
STRIPE_PRICE_TEAM_ID="price_..."
STRIPE_WEBHOOK_SECRET="whsec_..."`}</code></pre>
        </div>
      </div>
    </Card>
  );
}
