"use client";

import { Briefcase, ExternalLink, FileText, LayoutTemplate, Sparkles, Target, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { templates } from "@/lib/content";
import {
  ACTIVE_RESUME_VERSION_STORAGE_KEY,
  buildApplicationKitText,
  getAtsScore,
  getJobMatch,
  getMissingKeywords,
  normalizeResumeVersions,
  RESUME_VERSIONS_STORAGE_KEY
} from "@/lib/resume";
import type { ResumeVersion } from "@/lib/types";
import { pick } from "@/lib/types";

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

const copy = {
  eyebrow: { en: "Application dashboard", ar: "لوحة ملفات التقديم" },
  title: { en: "Manage every resume version from one simple place.", ar: "أدر كل نسخ السيرة الذاتية من مكان واحد بسيط." },
  subtitle: {
    en: "Review saved CV versions, continue editing the right application kit, and export the current package when it is ready.",
    ar: "راجع نسخ السيرة المحفوظة، أكمل تعديل حزمة التقديم المناسبة، وصدّرها عندما تصبح جاهزة."
  },
  emptyTitle: { en: "No saved application kits yet.", ar: "لا توجد حزم تقديم محفوظة بعد." },
  emptyBody: {
    en: "Open the Studio, answer the interview questions, then save your first resume version.",
    ar: "افتح الاستوديو، أجب على أسئلة المقابلة، ثم احفظ أول نسخة من السيرة."
  },
  openStudio: { en: "Open Studio", ar: "افتح الاستوديو" },
  signIn: { en: "Sign in to sync", ar: "سجل الدخول للمزامنة" },
  continueEditing: { en: "Continue editing", ar: "متابعة التعديل" },
  exportKit: { en: "Export kit", ar: "تصدير الحزمة" },
  versions: { en: "Saved versions", ar: "النسخ المحفوظة" },
  averageAts: { en: "Average ATS", ar: "متوسط ATS" },
  bestMatch: { en: "Best match", ar: "أفضل تطابق" },
  targetCompany: { en: "Target company", ar: "الشركة المستهدفة" },
  template: { en: "Template", ar: "القالب" },
  missing: { en: "Missing keywords", ar: "كلمات مفقودة" },
  updated: { en: "Updated", ar: "آخر تعديل" },
  noCompany: { en: "No company set", ar: "لا توجد شركة محددة" },
  notSet: { en: "Not set", ar: "غير محدد" },
  savedLocally: { en: "Saved locally", ar: "محفوظ محليًا" },
  savedToAccount: { en: "Saved to account", ar: "محفوظ في الحساب" },
  syncHint: {
    en: "Sign in to move from browser-only storage to database-backed persistence.",
    ar: "سجل الدخول للانتقال من الحفظ داخل المتصفح إلى حفظ مدعوم بقاعدة البيانات."
  },
  cloudReady: { en: "Database sync active", ar: "مزامنة قاعدة البيانات مفعلة" }
};

export function ApplicationsDashboard({ locale }: { locale: Locale }) {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [source, setSource] = useState<"local" | "account">("local");
  const [isLoading, setIsLoading] = useState(true);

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
          setUser(currentUser);
          const versionsResponse = await fetch("/api/resume-versions");
          const versionsData = await versionsResponse.json().catch(() => ({}));
          const accountVersions = normalizeResumeVersions(versionsData.versions || []);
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <Badge tone="primary">{pick(locale, copy.eyebrow)}</Badge>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{pick(locale, copy.title)}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{pick(locale, copy.subtitle)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={source === "account" ? "success" : "muted"}>{source === "account" ? pick(locale, copy.cloudReady) : pick(locale, copy.savedLocally)}</Badge>
            {!user && <Link href="/auth" locale={locale} className="text-xs font-semibold text-primary hover:underline">{pick(locale, copy.signIn)}</Link>}
          </div>
          {!user && <p className="mt-2 max-w-xl text-xs leading-5 text-muted-foreground">{pick(locale, copy.syncHint)}</p>}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <MetricCard label={pick(locale, copy.versions)} value={isLoading ? "—" : versions.length.toString()} icon={FileText} />
          <MetricCard label={pick(locale, copy.averageAts)} value={`${stats.averageAts}/100`} icon={Sparkles} />
          <MetricCard label={pick(locale, copy.bestMatch)} value={`${stats.bestMatch}%`} icon={Target} />
        </div>
      </section>

      {versions.length === 0 ? (
        <Card className="mt-8 p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Briefcase className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-bold">{pick(locale, copy.emptyTitle)}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{pick(locale, copy.emptyBody)}</p>
          <Link href="/studio" locale={locale} className="focus-ring mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">{pick(locale, copy.openStudio)}</Link>
        </Card>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {versions.map((version) => (
            <ApplicationCard key={version.id} locale={locale} version={version} source={source} onOpen={openVersion} onExport={exportKit} />
          ))}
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
            <Badge tone={source === "account" ? "success" : "muted"}>{source === "account" ? pick(locale, copy.savedToAccount) : pick(locale, copy.savedLocally)}</Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-primary">{version.draft.targetRole || pick(locale, copy.notSet)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {pick(locale, copy.targetCompany)}: {version.metadata.targetCompany || pick(locale, copy.noCompany)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">ATS {atsScore}</Badge>
          <Badge tone={missingKeywords.length ? "warning" : "success"}>{pick(locale, copy.missing)}: {missingKeywords.length}</Badge>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[0.7fr_1.3fr] sm:items-center">
        <div className="rounded-2xl border border-border bg-secondary p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>{pick(locale, copy.bestMatch)}</span>
            <span>{jobMatch}%</span>
          </div>
          <Progress value={jobMatch} />
          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
            <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
            <span>{pick(locale, copy.template)}: {template ? pick(locale, template.name) : version.metadata.selectedTemplateId}</span>
          </div>
        </div>

        <div className="space-y-2 text-xs leading-5 text-muted-foreground">
          <p>{version.draft.email || pick(locale, copy.notSet)} · {version.draft.location || pick(locale, copy.notSet)}</p>
          <p>{pick(locale, copy.updated)}: {formatDate(version.updatedAt, locale)}</p>
          {version.metadata.targetJobUrl && (
            <a href={version.metadata.targetJobUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
              {version.metadata.targetJobUrl}<ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/studio" locale={locale} onClick={() => onOpen(version.id)} className="focus-ring inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90">{pick(locale, copy.continueEditing)}</Link>
        <Button type="button" variant="secondary" size="sm" onClick={() => onExport(version)}>
          <FileText className="h-3.5 w-3.5" /> {pick(locale, copy.exportKit)}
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
