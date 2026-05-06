"use client";

import { Lightbulb, Link2, Loader2, Target } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Locale } from "@/i18n/routing";
import { ACTIVE_RESUME_VERSION_STORAGE_KEY, emptyApplicationMetadata, normalizeResumeVersions, RESUME_VERSIONS_STORAGE_KEY } from "@/lib/resume";
import type { JobMatchAnalysis, ResumeVersion } from "@/lib/types";

const copy = {
  en: {
    eyebrow: "Job match",
    title: "Compare the job with the resume version",
    subtitle: "Paste a job link or full job text, choose the version, and get a real match score with specific improvement advice.",
    hint: "Best result: paste the full job description. A link alone usually lacks enough text for accurate ATS matching.",
    version: "Resume version",
    company: "Company",
    url: "Job link",
    description: "Job description",
    analyze: "Analyze match",
    analyzing: "Analyzing...",
    score: "Match score",
    summary: "Summary",
    mustHave: "Must-have requirements",
    gaps: "Gaps to fix",
    bullets: "Suggested bullets",
    noVersions: "No versions yet. Create a resume version in Studio first.",
    placeholder: "Paste the job description, requirements, responsibilities, and preferred skills..."
  },
  ar: {
    eyebrow: "مطابقة الوظيفة",
    title: "قارن الوظيفة مع نسخة السيرة",
    subtitle: "أضف رابط الوظيفة أو نصها، اختر النسخة، واحصل على نسبة تطابق حقيقية مع نصائح تحسين واضحة.",
    hint: "أفضل نتيجة: الصق وصف الوظيفة كاملًا. الرابط وحده غالبًا لا يعطي معلومات كافية لمطابقة ATS دقيقة.",
    version: "نسخة السيرة",
    company: "الشركة",
    url: "رابط الوظيفة",
    description: "وصف الوظيفة",
    analyze: "تحليل المطابقة",
    analyzing: "جاري التحليل...",
    score: "نسبة التطابق",
    summary: "الملخص",
    mustHave: "المتطلبات الأساسية",
    gaps: "الفجوات المطلوب تحسينها",
    bullets: "Bullet points مقترحة",
    noVersions: "لا توجد نسخ بعد. أنشئ نسخة من الاستديو أولًا.",
    placeholder: "الصق وصف الوظيفة، المتطلبات، المسؤوليات، والمهارات المطلوبة..."
  }
};

export function JobMatchWorkspace({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [activeVersionId, setActiveVersionId] = useState("");
  const [company, setCompany] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<JobMatchAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function load() {
      const local = readLocalVersions();
      try {
        const response = await fetch("/api/resume-versions");
        const data = response.ok ? await response.json().catch(() => ({})) : {};
        const accountVersions = normalizeResumeVersions(data.versions || []);
        if (!mounted) return;
        const next = accountVersions.length ? accountVersions : local;
        setVersions(next);
        const storedActive = window.localStorage.getItem(ACTIVE_RESUME_VERSION_STORAGE_KEY);
        const active = next.find((version) => version.id === storedActive) || next[0];
        if (active) {
          setActiveVersionId(active.id);
          setCompany(active.metadata.targetCompany || "");
          setJobUrl(active.metadata.targetJobUrl || "");
          setJobDescription(active.draft.jobDescription || "");
        }
      } catch {
        if (!mounted) return;
        setVersions(local);
        setActiveVersionId(local[0]?.id || "");
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const activeVersion = useMemo(() => versions.find((version) => version.id === activeVersionId) || versions[0], [versions, activeVersionId]);

  async function analyze() {
    if (!activeVersion) return;
    setLoading(true);
    setAnalysis(null);
    try {
      const draft = { ...activeVersion.draft, jobDescription };
      const metadata = { ...emptyApplicationMetadata, ...activeVersion.metadata, targetCompany: company, targetJobUrl: jobUrl };
      const response = await fetch("/api/ai/job-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, draft, metadata, versionName: activeVersion.name })
      });
      const data = response.ok ? await response.json() : null;
      if (data) setAnalysis(data as JobMatchAnalysis);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr] lg:items-end">
        <div>
          <Badge tone="primary"><Target className="h-3.5 w-3.5" /> {text.eyebrow}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{text.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{text.subtitle}</p>
        </div>
        <Card className="border-primary/20 bg-primary/5 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-primary"><Lightbulb className="h-4 w-4" /> Hint</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.hint}</p>
        </Card>
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-6">
          {versions.length === 0 ? (
            <p className="text-sm text-muted-foreground">{text.noVersions}</p>
          ) : (
            <div className="grid gap-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">{text.version}</span>
                <select className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none" value={activeVersionId} onChange={(event) => setActiveVersionId(event.target.value)}>
                  {versions.map((version) => <option key={version.id} value={version.id}>{version.name}</option>)}
                </select>
              </label>
              <Field label={text.company} value={company} onChange={setCompany} />
              <Field label={text.url} icon value={jobUrl} onChange={setJobUrl} />
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">{text.description}</span>
                <textarea className="min-h-72 w-full resize-y rounded-2xl border border-border bg-background p-4 text-sm leading-6 outline-none" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder={text.placeholder} />
              </label>
              <Button onClick={analyze} disabled={loading || !activeVersion}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                {loading ? text.analyzing : text.analyze}
              </Button>
            </div>
          )}
        </Card>

        <Card className="p-6">
          {!analysis ? (
            <div className="flex min-h-96 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-secondary text-primary"><Target className="h-7 w-7" /></div>
              <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">{text.hint}</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-3xl border border-primary/20 bg-primary/5 p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="font-extrabold">{text.score}</h2>
                  <span className="text-3xl font-extrabold text-primary">{analysis.matchScore}%</span>
                </div>
                <Progress value={analysis.matchScore} />
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{analysis.summary}</p>
              </div>

              <ResultList title={text.mustHave} items={analysis.mustHave.map((item) => `${item.present ? "✓" : "•"} ${item.label} — ${item.evidence}`)} />
              <ResultList title={text.gaps} items={analysis.gaps.map((gap) => `${gap.label}: ${gap.recommendation}`)} />
              <ResultList title={text.bullets} items={analysis.suggestedBullets} />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, icon = false }: { label: string; value: string; onChange: (value: string) => void; icon?: boolean }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <span className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
        {icon && <Link2 className="h-4 w-4 shrink-0 text-primary" />}
        <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" value={value} onChange={(event) => onChange(event.target.value)} />
      </span>
    </label>
  );
}

function ResultList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="text-sm font-bold">{title}</h3>
      <div className="mt-3 grid gap-2">
        {items.map((item, index) => <p key={`${title}-${index}`} className="rounded-2xl border border-border bg-background p-3 text-sm leading-6 text-muted-foreground">{item}</p>)}
      </div>
    </div>
  );
}

function readLocalVersions() {
  if (typeof window === "undefined") return [];
  try {
    return normalizeResumeVersions(JSON.parse(window.localStorage.getItem(RESUME_VERSIONS_STORAGE_KEY) || "[]"));
  } catch {
    return [];
  }
}
