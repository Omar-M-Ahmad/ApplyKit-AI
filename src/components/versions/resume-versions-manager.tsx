"use client";

import { Copy, Edit3, FileText, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Link, type Locale } from "@/i18n/routing";
import { createResumeVersion, getAtsScore, getJobMatch, normalizeResumeVersions, ACTIVE_RESUME_VERSION_STORAGE_KEY, RESUME_VERSIONS_STORAGE_KEY } from "@/lib/resume";
import type { ResumeVersion } from "@/lib/types";
import { pick } from "@/lib/types";

const copy = {
  en: {
    eyebrow: "Resume versions",
    title: "Control every job-specific CV version",
    subtitle: "Keep the dashboard light. Manage version actions here: open, rename, duplicate, and delete.",
    hint: "Treat each version as a targeted application, not a generic resume copy.",
    loading: "Loading versions...",
    empty: "No versions yet. Create one in Studio or start from here.",
    create: "New version",
    open: "Edit in Studio",
    duplicate: "Duplicate",
    delete: "Delete",
    rename: "Rename",
    saveName: "Save name",
    ats: "ATS",
    match: "Job match",
    company: "Company",
    updated: "Updated",
    noCompany: "No company set"
  },
  ar: {
    eyebrow: "نسخ السيرة",
    title: "تحكم بكل نسخة CV مخصصة لوظيفة",
    subtitle: "خلّي لوحة التحكم خفيفة. إدارة النسخ تكون هنا: فتح، تعديل اسم، نسخ، وحذف.",
    hint: "تعامل مع كل نسخة كملف تقديم مخصص، وليس نسخة عامة من السيرة.",
    loading: "جاري تحميل النسخ...",
    empty: "لا توجد نسخ بعد. أنشئ نسخة من الاستديو أو ابدأ من هنا.",
    create: "نسخة جديدة",
    open: "تعديل في الاستديو",
    duplicate: "نسخ",
    delete: "حذف",
    rename: "تعديل الاسم",
    saveName: "حفظ الاسم",
    ats: "ATS",
    match: "تطابق الوظيفة",
    company: "الشركة",
    updated: "آخر تعديل",
    noCompany: "لا توجد شركة"
  }
};

export function ResumeVersionsManager({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState("");
  const [editingName, setEditingName] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      const local = readLocalVersions();
      try {
        const response = await fetch("/api/resume-versions");
        const data = response.ok ? await response.json().catch(() => ({})) : {};
        const accountVersions = normalizeResumeVersions(data.versions || []);
        if (!mounted) return;
        setVersions(accountVersions.length ? accountVersions : local);
      } catch {
        if (mounted) setVersions(local);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  const sortedVersions = useMemo(() => [...versions].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)), [versions]);

  async function persist(nextVersions: ResumeVersion[]) {
    setVersions(nextVersions);
    window.localStorage.setItem(RESUME_VERSIONS_STORAGE_KEY, JSON.stringify(nextVersions));
    await fetch("/api/resume-versions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ versions: nextVersions })
    }).catch(() => null);
  }

  function createNewVersion() {
    const version = createResumeVersion({ name: locale === "ar" ? "نسخة جديدة" : "New version" });
    void persist([version, ...versions]);
    window.localStorage.setItem(ACTIVE_RESUME_VERSION_STORAGE_KEY, version.id);
  }

  function duplicateVersion(version: ResumeVersion) {
    const duplicated: ResumeVersion = {
      ...version,
      id: crypto.randomUUID(),
      name: `${version.name} Copy`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    void persist([duplicated, ...versions]);
  }

  function deleteVersion(versionId: string) {
    const next = versions.filter((version) => version.id !== versionId);
    void persist(next);
  }

  function saveName(versionId: string) {
    const next = versions.map((version) => version.id === versionId ? { ...version, name: editingName.trim() || version.name, updatedAt: new Date().toISOString() } : version);
    setEditingId("");
    setEditingName("");
    void persist(next);
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr] lg:items-end">
        <div>
          <Badge tone="primary"><FileText className="h-3.5 w-3.5" /> {text.eyebrow}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{text.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{text.subtitle}</p>
        </div>
        <Card className="border-primary/20 bg-primary/5 p-5">
          <p className="text-sm font-bold text-primary">Hint</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.hint}</p>
          <Button className="mt-4" onClick={createNewVersion}><Plus className="h-4 w-4" /> {text.create}</Button>
        </Card>
      </section>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <Card key={item} className="h-52 animate-pulse bg-secondary/55" />)}
        </div>
      ) : sortedVersions.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">{text.empty}</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sortedVersions.map((version) => {
            const ats = getAtsScore(version.draft);
            const match = getJobMatch(version.draft);
            return (
              <Card key={version.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {editingId === version.id ? (
                      <div className="flex gap-2">
                        <input className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none" value={editingName} onChange={(event) => setEditingName(event.target.value)} />
                        <Button size="sm" onClick={() => saveName(version.id)}>{text.saveName}</Button>
                      </div>
                    ) : (
                      <h2 className="truncate text-lg font-extrabold">{version.name}</h2>
                    )}
                    <p className="mt-1 text-sm text-muted-foreground">{text.company}: {version.metadata.targetCompany || text.noCompany}</p>
                  </div>
                  <Badge tone="muted">{new Date(version.updatedAt).toLocaleDateString(locale)}</Badge>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Score label={text.ats} value={ats} suffix="/100" />
                  <Score label={text.match} value={match} suffix="%" />
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href="/studio" locale={locale} onClick={() => window.localStorage.setItem(ACTIVE_RESUME_VERSION_STORAGE_KEY, version.id)} className="focus-ring inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
                    <Edit3 className="h-4 w-4" /> {text.open}
                  </Link>
                  <Button variant="outline" size="sm" onClick={() => { setEditingId(version.id); setEditingName(version.name); }}>{text.rename}</Button>
                  <Button variant="secondary" size="sm" onClick={() => duplicateVersion(version)}><Copy className="h-4 w-4" /> {text.duplicate}</Button>
                  <Button variant="danger" size="sm" onClick={() => deleteVersion(version.id)}><Trash2 className="h-4 w-4" /> {text.delete}</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Score({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="text-muted-foreground">{value}{suffix}</span>
      </div>
      <Progress value={value} />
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
