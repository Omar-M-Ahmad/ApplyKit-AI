/**
 * Billing Page
 *
 * Shows subscription state, RevenueCat setup health, and upgrade actions.
 * Billing is powered by RevenueCat Web Purchase Links / customer portal routes,
 * not Stripe Checkout code inside the application.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckCircle2, CreditCard, Crown, ExternalLink, KeyRound, ShieldCheck, Sparkles, Webhook, XCircle, type LucideIcon } from "lucide-react";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link, type Locale } from "@/i18n/routing";
import { dashboardCopy, planCopy } from "@/lib/copy";
import { formatPlanLimit, getPlanDefinition, planDefinitions } from "@/lib/plans";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql, isDatabaseConfigured } from "@/lib/server/db";
import { getMonthlyUsage } from "@/lib/server/usage";
import { pick } from "@/lib/types";

const copy = {
  en: {
    eyebrow: "Billing settings",
    title: "Manage your ApplyKit subscription through RevenueCat",
    subtitle: "Review your current plan, usage, and upgrade path without mixing billing logic into the product workflow.",
    hint: "RevenueCat should be the source of truth for subscription events. ApplyKit only stores the resulting plan and entitlement snapshot.",
    currentPlan: "Current plan",
    role: "Role",
    upgradePro: "Subscribe to Pro",
    upgradeTeam: "Subscribe to Team",
    manage: "Manage subscription",
    notConfigured: "RevenueCat links are not configured yet. Add the purchase and portal URLs in .env.local.",
    availablePlans: "Available plans",
    setup: "RevenueCat setup",
    configured: "Configured",
    missing: "Missing",
    envTitle: "Required .env.local values",
    portal: "Customer portal",
    webhook: "Webhook authorization",
    purchase: "Purchase links",
    appUser: "App User ID",
    appUserHelp: "Use the signed-in user id as RevenueCat app_user_id. Do not use email as the RevenueCat identifier."
  },
  ar: {
    eyebrow: "إعدادات الفوترة",
    title: "إدارة اشتراك ApplyKit من خلال RevenueCat",
    subtitle: "راجع الخطة الحالية والاستخدام والترقية بدون خلط منطق الفوترة داخل تجربة المنتج.",
    hint: "RevenueCat يجب أن يكون مصدر الحقيقة للاشتراكات. ApplyKit يخزن فقط الخطة وبيانات entitlement الناتجة.",
    currentPlan: "الخطة الحالية",
    role: "الصلاحية",
    upgradePro: "الاشتراك في Pro",
    upgradeTeam: "الاشتراك في Team",
    manage: "إدارة الاشتراك",
    notConfigured: "روابط RevenueCat غير مضبوطة بعد. أضف روابط الشراء والبوابة داخل .env.local.",
    availablePlans: "الخطط المتاحة",
    setup: "إعداد RevenueCat",
    configured: "مضبوط",
    missing: "غير موجود",
    envTitle: "قيم .env.local المطلوبة",
    portal: "بوابة العميل",
    webhook: "تفويض Webhook",
    purchase: "روابط الشراء",
    appUser: "App User ID",
    appUserHelp: "استخدم id المستخدم المسجل كـ RevenueCat app_user_id. لا تستخدم الإيميل كمعرّف RevenueCat."
  }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "billing");
}

export default async function BillingPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) redirect(`/${locale}/auth?next=/${locale}/billing`);

  const text = copy[locale];
  const plan = getPlanDefinition(user.plan);
  const usage = await getMonthlyUsage(user.id).catch(() => ({ aiJobAnalysesThisMonth: 0, pdfExportsThisMonth: 0 }));
  const resumeVersions = await getResumeVersionCount(user.id).catch(() => 0);
  const config = {
    proPurchaseUrl: Boolean(process.env.REVENUECAT_PRO_PURCHASE_URL),
    teamPurchaseUrl: Boolean(process.env.REVENUECAT_TEAM_PURCHASE_URL),
    portalUrl: Boolean(process.env.REVENUECAT_CUSTOMER_PORTAL_URL || process.env.REVENUECAT_DASHBOARD_URL),
    webhookAuth: Boolean(process.env.REVENUECAT_WEBHOOK_AUTHORIZATION)
  };
  const isBillingConfigured = config.proPurchaseUrl && config.portalUrl;

  return (
    <AppSidebarShell locale={locale}>
      <div className="space-y-7">
        <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr] lg:items-end">
          <div>
            <Badge tone="primary"><CreditCard className="h-3.5 w-3.5" /> {text.eyebrow}</Badge>
            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{text.title}</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{text.subtitle}</p>
            {!isBillingConfigured && <p className="mt-4 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning">{text.notConfigured}</p>}
          </div>
          <Card className="border-primary/20 bg-primary/5 p-5">
            <p className="text-sm font-bold text-primary">Hint</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.hint}</p>
          </Card>
        </section>

        <section className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">{text.currentPlan}</p>
                <h2 className="mt-1 text-3xl font-extrabold">{pick(locale, plan.name)}</h2>
                <p className="mt-2 text-xs text-muted-foreground">{text.role}: {user.role}</p>
                <p className="mt-2 text-xs text-muted-foreground">{text.appUser}: {user.id}</p>
              </div>
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <a href={`/api/billing/checkout?plan=pro&locale=${locale}`} className="focus-ring inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
                {text.upgradePro}
              </a>
              <a href={`/api/billing/portal?locale=${locale}`} className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium transition hover:bg-secondary">
                {text.manage} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <UsageCard label={pick(locale, planCopy.resumeVersions)} used={resumeVersions} limit={plan.maxResumeVersions} locale={locale} />
            <UsageCard label={pick(locale, planCopy.aiJobAnalyses)} used={usage.aiJobAnalysesThisMonth} limit={plan.maxAiJobAnalysesPerMonth} locale={locale} />
            <UsageCard label={pick(locale, planCopy.pdfExports)} used={usage.pdfExportsThisMonth} limit={plan.maxPdfExportsPerMonth} locale={locale} />
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
          <Card className="p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">{text.availablePlans}</h2>
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {Object.values(planDefinitions).map((item) => (
                <div key={item.id} className="rounded-2xl border border-border bg-background p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold">{pick(locale, item.name)}</h3>
                    {item.id === user.plan && <Badge tone="success">{text.currentPlan}</Badge>}
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{pick(locale, item.badge)}</p>
                  <div className="mt-4 grid gap-2 text-xs text-muted-foreground">
                    <span>{pick(locale, planCopy.resumeVersions)}: {formatPlanLimit(item.maxResumeVersions)}</span>
                    <span>{pick(locale, planCopy.aiJobAnalyses)}: {formatPlanLimit(item.maxAiJobAnalysesPerMonth)}</span>
                    <span>{pick(locale, planCopy.pdfExports)}: {formatPlanLimit(item.maxPdfExportsPerMonth)}</span>
                  </div>
                  {item.id !== "free" && (
                    <a href={`/api/billing/checkout?plan=${item.id}&locale=${locale}`} className="focus-ring mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg bg-secondary px-3 text-sm font-semibold transition hover:bg-accent">
                      {item.id === "team" ? text.upgradeTeam : text.upgradePro}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-extrabold">{text.setup}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.appUserHelp}</p>
            <div className="mt-5 grid gap-3">
              <SetupRow label="REVENUECAT_PRO_PURCHASE_URL" configured={config.proPurchaseUrl} text={text} icon={Crown} />
              <SetupRow label="REVENUECAT_TEAM_PURCHASE_URL" configured={config.teamPurchaseUrl} text={text} icon={Crown} />
              <SetupRow label="REVENUECAT_CUSTOMER_PORTAL_URL" configured={config.portalUrl} text={text} icon={KeyRound} />
              <SetupRow label="REVENUECAT_WEBHOOK_AUTHORIZATION" configured={config.webhookAuth} text={text} icon={Webhook} />
            </div>
          </Card>
        </section>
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

function SetupRow({ label, configured, text, icon: Icon }: { label: string; configured: boolean; text: typeof copy.en; icon: LucideIcon }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-background p-4">
      <div className="flex min-w-0 gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="h-4 w-4" /></span>
        <p className="min-w-0 break-all font-mono text-xs font-semibold">{label}</p>
      </div>
      <Badge tone={configured ? "success" : "warning"}>
        {configured ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
        {configured ? text.configured : text.missing}
      </Badge>
    </div>
  );
}
