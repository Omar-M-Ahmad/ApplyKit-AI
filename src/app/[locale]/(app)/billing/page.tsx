/**
 * Billing Page
 *
 * Purpose:
 * - Shows the signed-in user's current plan, role, and monthly usage.
 * - Uses RevenueCat hosted purchase links and webhook configuration instead of direct Stripe Checkout.
 * - Keeps billing separate from the public pricing page for clearer permissions and UX.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BarChart3, CheckCircle2, CreditCard, ExternalLink, KeyRound, Link2, LockKeyhole, ShieldCheck, Sparkles, Webhook, XCircle, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link, type Locale } from "@/i18n/routing";
import { billingCopy, dashboardCopy, planCopy, revenueCatSetupCopy } from "@/lib/copy";
import { formatPlanLimit, getPlanDefinition } from "@/lib/plans";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql, isDatabaseConfigured } from "@/lib/server/db";
import { getRevenueCatBillingConfig } from "@/lib/server/revenuecat";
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
  const revenueCatConfig = getRevenueCatBillingConfig();
  const isBillingConfigured = Boolean(revenueCatConfig.proPurchaseLink && revenueCatConfig.webhookSecret);

  return (
    <main className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.82fr] lg:items-stretch">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-6 p-6 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <Badge tone="primary"><CreditCard className="h-3.5 w-3.5" /> {pick(locale, billingCopy.eyebrow)}</Badge>
              <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{pick(locale, billingCopy.title)}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{pick(locale, billingCopy.subtitle)}</p>
              {!isBillingConfigured && <p className="mt-4 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">{pick(locale, billingCopy.notConfigured)}</p>}
            </div>
            <a href={revenueCatConfig.dashboardUrl} target="_blank" rel="noreferrer" className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:bg-secondary">
              {pick(locale, revenueCatSetupCopy.dashboardButton)}
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <div className="grid border-t border-border bg-secondary/40 sm:grid-cols-3">
            <BillingSignal icon={ShieldCheck} label={pick(locale, planCopy.currentPlan)} value={pick(locale, plan.name)} />
            <BillingSignal icon={BarChart3} label={pick(locale, billingCopy.role)} value={user.role} />
            <BillingSignal icon={LockKeyhole} label="App User ID" value={user.id.slice(0, 8)} />
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">RevenueCat</p>
                <h2 className="mt-2 text-2xl font-extrabold">{pick(locale, plan.name)}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{pick(locale, revenueCatSetupCopy.sandboxNote)}</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></span>
            </div>
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <a href={`/api/billing/checkout?plan=pro&locale=${locale}`} className="focus-ring inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
              {pick(locale, billingCopy.upgradePro)}
            </a>
            <a href={`/api/billing/portal?locale=${locale}`} className="focus-ring inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold transition hover:bg-secondary">
              {pick(locale, billingCopy.manageBilling)}
            </a>
          </div>
        </Card>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        <UsageCard label={pick(locale, planCopy.resumeVersions)} used={resumeVersions} limit={plan.maxResumeVersions} locale={locale} />
        <UsageCard label={pick(locale, planCopy.aiJobAnalyses)} used={usage.aiJobAnalysesThisMonth} limit={plan.maxAiJobAnalysesPerMonth} locale={locale} />
        <UsageCard label={pick(locale, planCopy.pdfExports)} used={usage.pdfExportsThisMonth} limit={plan.maxPdfExportsPerMonth} locale={locale} />
      </section>

      <Card className="grid gap-4 p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Sparkles className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold">{pick(locale, billingCopy.serverLimits)}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{pick(locale, billingCopy.serverLimitsBody)}</p>
        </div>
        <Link href="/pricing" locale={locale} className="focus-ring inline-flex h-10 items-center justify-center rounded-lg bg-secondary px-4 text-sm font-medium transition hover:bg-accent">
          {pick(locale, dashboardCopy.upgrade)}
        </Link>
      </Card>

      <RevenueCatSetupGuide locale={locale} config={revenueCatConfig} />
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

function BillingSignal({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="border-border p-4 sm:border-e last:sm:border-e-0">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background text-primary"><Icon className="h-4 w-4" /></span>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="truncate text-sm font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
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

function RevenueCatSetupGuide({ locale, config }: { locale: Locale; config: ReturnType<typeof getRevenueCatBillingConfig> }) {
  const rows = [
    { key: "NEXT_PUBLIC_REVENUECAT_WEB_API_KEY", label: pick(locale, revenueCatSetupCopy.publicApiKey), value: config.publicApiKey, icon: KeyRound, help: pick(locale, revenueCatSetupCopy.publicKeyPath) },
    { key: "REVENUECAT_SECRET_API_KEY", label: pick(locale, revenueCatSetupCopy.secretApiKey), value: config.secretApiKey, icon: KeyRound, help: pick(locale, revenueCatSetupCopy.secretKeyPath) },
    { key: "REVENUECAT_PRO_PURCHASE_URL", label: pick(locale, revenueCatSetupCopy.proPurchaseLink), value: Boolean(config.proPurchaseLink), icon: Link2, help: pick(locale, revenueCatSetupCopy.purchaseLinkPath) },
    { key: "REVENUECAT_TEAM_PURCHASE_URL", label: pick(locale, revenueCatSetupCopy.teamPurchaseLink), value: Boolean(config.teamPurchaseLink), icon: Link2, help: pick(locale, revenueCatSetupCopy.purchaseLinkPath) },
    { key: "REVENUECAT_CUSTOMER_PORTAL_URL", label: pick(locale, revenueCatSetupCopy.customerPortalUrl), value: Boolean(config.customerPortalUrl), icon: ExternalLink, help: pick(locale, revenueCatSetupCopy.portalPath) },
    { key: "REVENUECAT_WEBHOOK_AUTHORIZATION", label: pick(locale, revenueCatSetupCopy.webhookAuthorization), value: config.webhookSecret, icon: Webhook, help: pick(locale, revenueCatSetupCopy.webhookPath) },
    { key: "REVENUECAT_PRO_ENTITLEMENT_ID", label: pick(locale, revenueCatSetupCopy.entitlementId), value: Boolean(config.entitlementId), icon: ShieldCheck, help: pick(locale, revenueCatSetupCopy.entitlementPath) }
  ];

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <Badge tone="primary"><KeyRound className="h-3.5 w-3.5" /> {pick(locale, revenueCatSetupCopy.title)}</Badge>
          <h2 className="mt-3 text-xl font-bold">{pick(locale, revenueCatSetupCopy.stepsTitle)}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{pick(locale, revenueCatSetupCopy.subtitle)}</p>
        </div>
        <p className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs leading-5 text-warning md:max-w-sm">{pick(locale, revenueCatSetupCopy.sandboxNote)}</p>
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
                  {row.value ? pick(locale, revenueCatSetupCopy.configured) : pick(locale, revenueCatSetupCopy.missing)}
                </Badge>
              </div>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">{row.help}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background p-4">
          <h3 className="text-sm font-semibold">{pick(locale, revenueCatSetupCopy.webhookEndpoint)}</h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-secondary p-3 text-xs text-muted-foreground"><code>{`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/billing/webhook`}</code></pre>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <h3 className="text-sm font-semibold">{pick(locale, revenueCatSetupCopy.envTitle)}</h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-secondary p-3 text-xs text-muted-foreground"><code>{`NEXT_PUBLIC_REVENUECAT_WEB_API_KEY=""
REVENUECAT_SECRET_API_KEY=""
REVENUECAT_PRO_PURCHASE_URL=""
REVENUECAT_TEAM_PURCHASE_URL=""
REVENUECAT_CUSTOMER_PORTAL_URL="https://app.revenuecat.com/"
REVENUECAT_WEBHOOK_AUTHORIZATION="Bearer replace-with-random-secret"
REVENUECAT_PRO_ENTITLEMENT_ID="pro"`}</code></pre>
        </div>
      </div>
    </Card>
  );
}
