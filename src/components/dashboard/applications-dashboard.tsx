"use client";

import { Briefcase, CalendarDays, ExternalLink, FileText, LayoutTemplate, Mail, Sparkles, Target, UserRound, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { applicationStatusLabels, dashboardCopy, planCopy } from "@/lib/copy";
import { templates } from "@/lib/content";
import { formatPlanLimit, getPlanDefinition, getPlanUsage, normalizePlanId } from "@/lib/plans";
import {
  ACTIVE_RESUME_VERSION_STORAGE_KEY,
  buildApplicationKitText,
  getAtsScore,
  getJobMatch,
  getMissingKeywords,
  normalizeResumeVersions,
  RESUME_VERSIONS_STORAGE_KEY
} from "@/lib/resume";
import type { PlanId, ResumeVersion } from "@/lib/types";
import { pick } from "@/lib/types";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  plan?: PlanId;
}

export function ApplicationsDashboard({ locale }: { locale: Locale }) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [source, setSource] = useState<"local" | "account">("local");
  const [isLoading, setIsLoading] = useState(true);
  const [serverUsage, setServerUsage] = useState({ aiJobAnalysesThisMonth: 0, pdfExportsThisMonth: 0 });

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      const localVersions = readLocalVersions();

      try {
        const authResponse = await fetch("/api/auth/me");
        const authData = await authResponse.json().catch(() => ({}));
        const currentUser = authData.user as AuthUser | undefined;

        if (!mounted) return;

        if (currentUser) {
          setUser({ ...currentUser, plan: normalizePlanId(currentUser.plan) });
          const versionsResponse = await fetch("/api/resume-versions");
          const versionsData = await versionsResponse.json().catch(() => ({}));
          const accountVersions = normalizeResumeVersions(versionsData.versions || []);
          const usageResponse = await fetch("/api/usage");
          const usageData = usageResponse.ok ? await usageResponse.json().catch(() => ({})) : {};
          setServerUsage({
            aiJobAnalysesThisMonth: Number(usageData.usage?.aiJobAnalysesThisMonth) || 0,
            pdfExportsThisMonth: Number(usageData.usage?.pdfExportsThisMonth) || 0
          });
          setVersions(accountVersions.length ? accountVersions : localVersions);
          setSource("account");
          return;
        }
      } catch {
        // Local storage remains the safe fallback when the DB is not configured.
      } finally {
        if (mounted) setIsLoading(false);
      }

      if (mounted) {
        setVersions(localVersions);
        setSource("local");
        setIsLoading(false);
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const plan = getPlanDefinition(user?.plan);
  const usage = getPlanUsage(versions, serverUsage);
  const stats = useMemo(() => {
    const atsScores = versions.map((version) => getAtsScore(version.draft));
    const matchScores = versions.map((version) => getJobMatch(version.draft));
    const averageAts = atsScores.length ? Math.round(atsScores.reduce((sum, score) => sum + score, 0) / atsScores.length) : 0;
    const bestMatch = matchScores.length ? Math.max(...matchScores) : 0;

    return { averageAts, bestMatch };
  }, [versions]);

  function openVersion(versionId: string) {
    window.localStorage.setItem(ACTIVE_RESUME_VERSION_STORAGE_KEY, versionId);
  }

  async function exportKit(version: ResumeVersion) {
    const atsScore = getAtsScore(version.draft);
    const jobMatch = getJobMatch(version.draft);
    const missingKeywords = getMissingKeywords(version.draft);
    const kitText = buildApplicationKitText({
      draft: version.draft,
      metadata: version.metadata,
      locale,
      atsScore,
      jobMatch,
      missingKeywords
    });
    const blob = new Blob([kitText], { type: "text/plain;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFileName(version.name)}-application-kit.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    if (user) {
      await fetch("/api/application-kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: version.id, title: version.name, content: kitText, snapshot: version })
      }).catch(() => null);
    }
  }

  return (
    <div className="w-full">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <Badge tone="primary">{pick(locale, dashboardCopy.eyebrow)}</Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{pick(locale, dashboardCopy.title)}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{pick(locale, dashboardCopy.subtitle)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={source === "account" ? "success" : "muted"}>{source === "account" ? pick(locale, dashboardCopy.cloudReady) : pick(locale, dashboardCopy.savedLocally)}</Badge>
            <Badge tone="primary">{pick(locale, dashboardCopy.plan)}: {pick(locale, plan.name)}</Badge>
            {!user && <Link href="/auth" locale={locale} className="text-xs font-semibold text-primary hover:underline">{pick(locale, dashboardCopy.signIn)}</Link>}
          </div>
          {!user && <p className="mt-2 max-w-xl text-xs leading-5 text-muted-foreground">{pick(locale, dashboardCopy.syncHint)}</p>}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <MetricCard label={pick(locale, dashboardCopy.versions)} value={isLoading ? "—" : versions.length.toString()} icon={FileText} />
          <MetricCard label={pick(locale, dashboardCopy.averageAts)} value={`${stats.averageAts}/100`} icon={Sparkles} />
          <MetricCard label={pick(locale, dashboardCopy.bestMatch)} value={`${stats.bestMatch}%`} icon={Target} />
        </div>
      </section>

      <Card className="mt-6 grid gap-4 p-5 md:grid-cols-[0.8fr_1.2fr] md:items-center">
        <div>
          <h2 className="text-sm font-semibold">{pick(locale, planCopy.usageTitle)}</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, planCopy.usageDescription)}</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <UsageBlock label={pick(locale, planCopy.resumeVersions)} used={usage.resumeVersions} limit={plan.maxResumeVersions} locale={locale} />
          <UsageBlock label={pick(locale, planCopy.aiJobAnalyses)} used={usage.aiJobAnalysesThisMonth} limit={plan.maxAiJobAnalysesPerMonth} locale={locale} />
          <UsageBlock label={pick(locale, planCopy.pdfExports)} used={usage.pdfExportsThisMonth} limit={plan.maxPdfExportsPerMonth} locale={locale} />
        </div>
      </Card>

      <Card className="mt-6 border-primary/20 bg-primary/5 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-bold text-primary">Hint</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {locale === "ar" ? "لوحة التحكم تعرض ملخصًا فقط. إدارة النسخ والمطابقة والفوترة لها صفحات منفصلة لتقليل التشتيت." : "The dashboard is now a light overview. Versions, job matching, and billing each have their own focused page."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/studio/versions" locale={locale} className="focus-ring inline-flex h-9 items-center justify-center rounded-lg bg-secondary px-3 text-sm font-semibold transition hover:bg-accent">
              {locale === "ar" ? "إدارة النسخ" : "Manage versions"}
            </Link>
            <Link href="/studio/job" locale={locale} className="focus-ring inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90">
              {locale === "ar" ? "مطابقة وظيفة" : "Match a job"}
            </Link>
          </div>
        </div>
      </Card>

      {versions.length === 0 ? (
        <Card className="mt-8 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Briefcase className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold">{pick(locale, dashboardCopy.emptyTitle)}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{pick(locale, dashboardCopy.emptyBody)}</p>
          <Link href="/studio" locale={locale} className="focus-ring mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">{pick(locale, dashboardCopy.openStudio)}</Link>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {versions.slice(0, 4).map((version) => (
            <ApplicationCard key={version.id} locale={locale} version={version} source={source} onOpen={openVersion} onExport={exportKit} />
          ))}
        </div>
      )}

      {versions.length > 4 && (
        <div className="mt-5 text-center">
          <Link href="/studio/versions" locale={locale} className="text-sm font-semibold text-primary hover:underline">
            {locale === "ar" ? "عرض كل النسخ" : "View all versions"}
          </Link>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <Card className="p-4">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
    </Card>
  );
}

function TrackerLine({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <p className="flex items-center gap-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
      <span>{label}: {value}</span>
    </p>
  );
}

function UsageBlock({ label, used, limit, locale }: { label: string; used: number; limit: number | null; locale: Locale }) {
  const unlimited = limit === null;
  const progress = unlimited ? 100 : Math.min(100, Math.round((used / Math.max(limit, 1)) * 100));

  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{unlimited ? pick(locale, dashboardCopy.unlimited) : `${used}/${formatPlanLimit(limit)}`}</span>
      </div>
      <Progress value={progress} />
    </div>
  );
}

function ApplicationCard({ locale, version, source, onOpen, onExport }: {
  locale: Locale;
  version: ResumeVersion;
  source: "local" | "account";
  onOpen: (versionId: string) => void;
  onExport: (version: ResumeVersion) => void;
}) {
  const atsScore = getAtsScore(version.draft);
  const jobMatch = getJobMatch(version.draft);
  const missingKeywords = getMissingKeywords(version.draft);
  const template = templates.find((item) => item.id === version.metadata.selectedTemplateId);

  return (
    <Card className="overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-primary/40">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">{version.name}</h2>
            <Badge tone={source === "account" ? "success" : "muted"}>{source === "account" ? pick(locale, dashboardCopy.savedToAccount) : pick(locale, dashboardCopy.savedLocally)}</Badge>
            <Badge tone="primary">{pick(locale, applicationStatusLabels[version.metadata.applicationStatus])}</Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-primary">{version.draft.targetRole || pick(locale, dashboardCopy.notSet)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {pick(locale, dashboardCopy.targetCompany)}: {version.metadata.targetCompany || pick(locale, dashboardCopy.noCompany)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">ATS {atsScore}</Badge>
          <Badge tone={missingKeywords.length ? "warning" : "success"}>{pick(locale, dashboardCopy.missing)}: {missingKeywords.length}</Badge>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[0.7fr_1.3fr] sm:items-center">
        <div className="rounded-2xl border border-border bg-secondary p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{pick(locale, dashboardCopy.bestMatch)}</span>
            <span>{jobMatch}%</span>
          </div>
          <Progress value={jobMatch} />
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
            <span>{pick(locale, dashboardCopy.template)}: {template ? pick(locale, template.name) : version.metadata.selectedTemplateId}</span>
          </div>
        </div>

        <div className="space-y-2 text-xs leading-5 text-muted-foreground">
          <p>{version.draft.email || pick(locale, dashboardCopy.notSet)} · {version.draft.location || pick(locale, dashboardCopy.notSet)}</p>
          <p>{pick(locale, dashboardCopy.updated)}: {formatDate(version.updatedAt, locale)}</p>
          <TrackerLine icon={CalendarDays} label={pick(locale, dashboardCopy.applied)} value={version.metadata.appliedDate ? formatDate(version.metadata.appliedDate, locale) : pick(locale, dashboardCopy.notSet)} />
          <TrackerLine icon={CalendarDays} label={pick(locale, dashboardCopy.interview)} value={version.metadata.interviewDate ? formatDate(version.metadata.interviewDate, locale) : pick(locale, dashboardCopy.notSet)} />
          <TrackerLine icon={CalendarDays} label={pick(locale, dashboardCopy.followUp)} value={version.metadata.followUpDate ? formatDate(version.metadata.followUpDate, locale) : pick(locale, dashboardCopy.notSet)} />
          <TrackerLine icon={UserRound} label={pick(locale, dashboardCopy.recruiter)} value={version.metadata.recruiterName || pick(locale, dashboardCopy.notSet)} />
          <TrackerLine icon={Mail} label={pick(locale, dashboardCopy.nextAction)} value={version.metadata.nextAction || pick(locale, dashboardCopy.noNextAction)} />
          {version.metadata.jobSource && <p>{pick(locale, dashboardCopy.source)}: {version.metadata.jobSource}</p>}
          {version.metadata.targetJobUrl && (
            <a href={version.metadata.targetJobUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              {version.metadata.targetJobUrl}<ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/studio" locale={locale} onClick={() => onOpen(version.id)} className="focus-ring inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90">{pick(locale, dashboardCopy.continueEditing)}</Link>
        <Button type="button" variant="secondary" size="sm" onClick={() => onExport(version)}>
          <FileText className="h-3.5 w-3.5" /> {pick(locale, dashboardCopy.exportKit)}
        </Button>
      </div>
    </Card>
  );
}

function readLocalVersions() {
  const storedVersions = window.localStorage.getItem(RESUME_VERSIONS_STORAGE_KEY);
  if (!storedVersions) return [];

  try {
    return normalizeResumeVersions(JSON.parse(storedVersions));
  } catch {
    return [];
  }
}

function formatDate(value: string, locale: Locale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", { dateStyle: "medium" }).format(date);
}

function sanitizeFileName(value: string) {
  const clean = value.trim().replace(/[^a-z0-9\u0600-\u06FF-_]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
  return clean || "applykit";
}
