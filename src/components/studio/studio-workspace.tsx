"use client";

import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Code,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  Rocket,
  Save,
  Send,
  Shield,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  User,
  type LucideIcon
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ResumeTemplatePreview } from "@/components/templates/resume-template-preview";
import { Link, type Locale } from "@/i18n/routing";
import { applicationStatusLabels, planCopy } from "@/lib/copy";
import { interviewQuestions, studioCopy, templates } from "@/lib/content";
import {
  buildApplicationKitText,
  buildBeforeAfterSuggestions,
  buildCoverLetterParagraphs,
  buildLinkedInVariants,
  buildRewriteExample,
  buildSummary,
  createResumeVersion,
  defaultDraft,
  detectWritingIssues,
  duplicateResumeVersion,
  emptyApplicationMetadata,
  findWeakBullets,
  getAtsScore,
  getCompletedCount,
  getJobMatch,
  getKeywordInsights,
  getMissingKeywords,
  getRecruiterReadiness,
  getResumeScoreBreakdown,
  getTargetKeywords,
  LEGACY_DRAFT_STORAGE_KEY,
  normalizeResumeDraft,
  normalizeResumeVersions,
  RESUME_VERSIONS_STORAGE_KEY,
  SELECTED_TEMPLATE_STORAGE_KEY,
  ACTIVE_RESUME_VERSION_STORAGE_KEY,
  normalizeTemplateId
} from "@/lib/resume";
import { canCreateResumeVersion, getPlanDefinition, getPlanUsage, normalizePlanId } from "@/lib/plans";
import type { AiChatResponse, ApplicationMetadata, ApplicationStatus, ChatMessage, JobMatchAnalysis, OutputTab, ResumeDraft, ResumeTemplateId, ResumeVersion, WorkflowStage } from "@/lib/types";
import { getTextDirection, pick } from "@/lib/types";
import { cn } from "@/lib/utils";
import { exportApplicationKitPdf, exportCoverLetterPdf, exportResumePdf } from "@/lib/pdf-export";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  plan?: string;
  role?: string;
}

export type StudioWorkspaceView = "studio" | "job" | "versions";

const applicationStatuses: ApplicationStatus[] = ["draft", "saved", "applied", "interviewing", "offer", "rejected"];

const iconMap = {
  user: User,
  briefcase: Briefcase,
  clock: Clock,
  mapPin: MapPin,
  mail: Mail,
  phone: Phone,
  linkedin: Linkedin,
  code: Code,
  rocket: Rocket,
  graduationCap: GraduationCap,
  globe: Globe,
  fileText: FileText,
  trendingUp: TrendingUp,
  target: Target
};

export function StudioWorkspace({ locale, view = "studio" }: { locale: Locale; view?: StudioWorkspaceView }) {
  const t = useTranslations("Studio");
  const common = useTranslations("Common");
  const [versions, setVersions] = useState<ResumeVersion[]>(() => [createResumeVersion({ name: pick(locale, studioCopy.versions.defaultName) })]);
  const [activeVersionId, setActiveVersionId] = useState(versions[0]?.id || "");
  const [expandedId, setExpandedId] = useState<keyof ResumeDraft>("fullName");
  const [activeTab, setActiveTab] = useState<OutputTab>("resume");
  const [activeStage, setActiveStage] = useState<WorkflowStage>("interview");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [jobAnalyses, setJobAnalyses] = useState<Record<string, JobMatchAnalysis>>({});
  const [isAnalyzingJob, setIsAnalyzingJob] = useState(false);
  const [jobAnalysisError, setJobAnalysisError] = useState("");
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [cloudStatus, setCloudStatus] = useState<"local" | "account">("local");
  const [isCloudSaving, setIsCloudSaving] = useState(false);
  const [hasLoadedVersions, setHasLoadedVersions] = useState(false);
  const [serverUsage, setServerUsage] = useState({ aiJobAnalysesThisMonth: 0, pdfExportsThisMonth: 0 });
  const versionsRef = useRef(versions);
  const activeVersionIdRef = useRef(activeVersionId);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSyncedPayloadRef = useRef("");
  const [isPending, startTransition] = useTransition();

  const activePlanId = normalizePlanId(authUser?.plan);
  const activePlan = getPlanDefinition(activePlanId);
  const activePlanUsage = getPlanUsage(versions, serverUsage);
  const canCreateMoreVersions = canCreateResumeVersion(activePlanId, versions);

  const activeVersion = useMemo(() => versions.find((version) => version.id === activeVersionId) || versions[0], [activeVersionId, versions]);
  const jobAnalysis = activeVersionId ? jobAnalyses[activeVersionId] : undefined;
  const draft = activeVersion?.draft || defaultDraft;
  const metadata = activeVersion?.metadata || emptyApplicationMetadata;
  const completed = getCompletedCount(draft);
  const progress = Math.round((completed / interviewQuestions.length) * 100);
  const atsScore = getAtsScore(draft);
  const jobMatch = jobAnalysis?.matchScore ?? getJobMatch(draft);
  const missingKeywords = getMissingKeywords(draft);
  const scoreBreakdown = getResumeScoreBreakdown(draft);
  const currentQuestion = interviewQuestions.find((question) => question.id === expandedId) || interviewQuestions[0];
  const suggestions = studioCopy.suggestions.map((suggestion) => pick(locale, suggestion));

  useEffect(() => {
    versionsRef.current = versions;
  }, [versions]);

  useEffect(() => {
    activeVersionIdRef.current = activeVersionId;
  }, [activeVersionId]);

  useEffect(() => {
    const storedVersions = window.localStorage.getItem(RESUME_VERSIONS_STORAGE_KEY);
    const legacyDraft = window.localStorage.getItem(LEGACY_DRAFT_STORAGE_KEY);
    const storedTemplateId = readPreferredTemplateIdFromBrowser();
    const storedActiveVersionId = window.localStorage.getItem(ACTIVE_RESUME_VERSION_STORAGE_KEY);

    if (storedVersions) {
      try {
        const parsedVersions = normalizeResumeVersions(JSON.parse(storedVersions), pick(locale, studioCopy.versions.defaultName));
        const activeFromStorage = parsedVersions.find((version) => version.id === storedActiveVersionId);
        const activeId = activeFromStorage?.id || parsedVersions[0].id;
        const preparedVersions = parsedVersions.map((version) => version.id === activeId ? { ...version, metadata: { ...version.metadata, selectedTemplateId: storedTemplateId } } : version);
        setVersions(preparedVersions);
        setActiveVersionId(activeId);
        setHasLoadedVersions(true);
        return;
      } catch {
        // Fall through to the legacy migration path.
      }
    }

    if (legacyDraft) {
      try {
        const migrated = createResumeVersion({
          name: pick(locale, studioCopy.versions.defaultName),
          draft: normalizeResumeDraft(JSON.parse(legacyDraft)),
          metadata: { selectedTemplateId: storedTemplateId }
        });
        setVersions([migrated]);
        setActiveVersionId(migrated.id);
        setHasLoadedVersions(true);
        return;
      } catch {
        // Fall through to the default version path.
      }
    }

    const initial = createResumeVersion({ name: pick(locale, studioCopy.versions.defaultName), metadata: { selectedTemplateId: storedTemplateId } });
    setVersions([initial]);
    setActiveVersionId(initial.id);
    setHasLoadedVersions(true);
  }, [locale]);

  useEffect(() => {
    let mounted = true;

    async function loadAccountVersions() {
      try {
        const authResponse = await fetch("/api/auth/me");
        const authData = await authResponse.json().catch(() => ({}));
        const user = authData.user as AuthUser | undefined;

        if (!mounted || !user) return;

        const versionsResponse = await fetch("/api/resume-versions");
        const versionsData = versionsResponse.ok ? await versionsResponse.json().catch(() => ({})) : {};
        const rawAccountVersions = Array.isArray(versionsData.versions) ? versionsData.versions : [];
        const preferredTemplateId = readPreferredTemplateIdFromBrowser();
        const accountVersions = rawAccountVersions.length ? normalizeResumeVersions(rawAccountVersions, pick(locale, studioCopy.versions.defaultName)) : [];

        if (!mounted) return;

        if (accountVersions.length) {
          const storedActiveVersionId = window.localStorage.getItem(ACTIVE_RESUME_VERSION_STORAGE_KEY);
          const activeFromAccount = accountVersions.find((version) => version.id === storedActiveVersionId);
          const activeId = activeFromAccount?.id || accountVersions[0].id;
          const preparedAccountVersions = accountVersions.map((version) => version.id === activeId ? { ...version, metadata: { ...version.metadata, selectedTemplateId: preferredTemplateId } } : version);
          versionsRef.current = preparedAccountVersions;
          setVersions(preparedAccountVersions);
          setActiveVersionId(activeId);
        }

        const usageResponse = await fetch("/api/usage");
        const usageData = usageResponse.ok ? await usageResponse.json().catch(() => ({})) : {};
        setServerUsage({
          aiJobAnalysesThisMonth: Number(usageData.usage?.aiJobAnalysesThisMonth) || 0,
          pdfExportsThisMonth: Number(usageData.usage?.pdfExportsThisMonth) || 0
        });

        setAuthUser({ ...user, plan: normalizePlanId(user.plan) });
        setCloudStatus("account");
      } catch {
        // Keep local-only mode when auth or the database is not configured.
      }
    }

    loadAccountVersions();

    return () => {
      mounted = false;
    };
  }, [locale]);

  useEffect(() => {
    if (activeVersionId) {
      window.localStorage.setItem(ACTIVE_RESUME_VERSION_STORAGE_KEY, activeVersionId);
    }
  }, [activeVersionId]);

  useEffect(() => {
    if (!hasLoadedVersions || !versions.length) return;

    writeVersionsToLocalStorage(versions);

    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    autosaveTimerRef.current = setTimeout(() => {
      void persistVersions(versions, { manual: false, updateStateFromServer: false });
    }, authUser ? 900 : 0);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [versions, activeVersionId, authUser, hasLoadedVersions]);

  function changeWorkflowStage(stage: WorkflowStage) {
    setActiveStage(stage);

    if (stage === "interview") {
      const firstIncomplete = interviewQuestions.find((question) => !draft[question.id]?.trim());
      setExpandedId(firstIncomplete?.id || "fullName");
      setActiveTab("resume");
      return;
    }

    if (stage === "optimize") {
      setActiveTab("ats");
      return;
    }

    setActiveTab("kit");
  }

  function selectActiveVersion(id: string) {
    activeVersionIdRef.current = id;
    setActiveVersionId(id);
  }

  function updateField(id: keyof ResumeDraft, value: string) {
    updateActiveVersion((version) => ({
      ...version,
      draft: { ...version.draft, [id]: value }
    }));
  }

  function updateMetadata<T extends keyof ApplicationMetadata>(field: T, value: ApplicationMetadata[T]) {
    updateActiveVersion((version) => ({
      ...version,
      metadata: { ...version.metadata, [field]: value }
    }));
  }

  function updateVersionName(value: string) {
    updateActiveVersion((version) => ({ ...version, name: value }));
  }

  function updateActiveVersion(updater: (version: ResumeVersion) => ResumeVersion) {
    setSaveStatus("");
    setVersions((current) => {
      const next = current.map((version) => {
        if (version.id !== activeVersionIdRef.current) return version;
        return { ...updater(version), updatedAt: new Date().toISOString() };
      });
      versionsRef.current = next;
      return next;
    });
  }

  function createNewVersion() {
    if (!canCreateMoreVersions) {
      setSaveStatus(pick(locale, planCopy.limitReached));
      return;
    }

    const version = createResumeVersion({
      name: `${pick(locale, studioCopy.versions.defaultName)} ${versions.length + 1}`,
      metadata: { selectedTemplateId: metadata.selectedTemplateId }
    });
    setVersions((current) => {
      const next = [...current, version];
      versionsRef.current = next;
      return next;
    });
    activeVersionIdRef.current = version.id;
    setActiveVersionId(version.id);
    setMessages([]);
    setSaveStatus("");
  }

  function duplicateActiveVersion() {
    if (!activeVersion) return;
    if (!canCreateMoreVersions) {
      setSaveStatus(pick(locale, planCopy.limitReached));
      return;
    }
    const duplicated = duplicateResumeVersion(activeVersion, pick(locale, studioCopy.versions.duplicateSuffix));
    setVersions((current) => {
      const next = [...current, duplicated];
      versionsRef.current = next;
      return next;
    });
    activeVersionIdRef.current = duplicated.id;
    setActiveVersionId(duplicated.id);
    setMessages([]);
    setSaveStatus("");
  }

  function deleteActiveVersion() {
    if (versions.length <= 1) {
      setSaveStatus(pick(locale, studioCopy.versions.deleteBlocked));
      return;
    }

    const nextVersions = versionsRef.current.filter((version) => version.id !== activeVersionIdRef.current);
    const nextActiveId = nextVersions[0].id;
    versionsRef.current = nextVersions;
    activeVersionIdRef.current = nextActiveId;
    setVersions(nextVersions);
    setActiveVersionId(nextActiveId);
    setMessages([]);
    setSaveStatus("");
    void persistVersions(nextVersions, { manual: true, updateStateFromServer: false });
  }

  function normalizeVersionsForSave(input: ResumeVersion[]) {
    return input.map((version) => ({
      ...version,
      name: version.name.trim() || pick(locale, studioCopy.versions.defaultName),
      draft: normalizeResumeDraft(version.draft),
      metadata: { ...emptyApplicationMetadata, ...version.metadata, selectedTemplateId: normalizeTemplateId(version.metadata.selectedTemplateId) }
    }));
  }

  function writeVersionsToLocalStorage(input: ResumeVersion[]) {
    const normalizedVersions = normalizeVersionsForSave(input);
    const activeId = activeVersionIdRef.current;
    const active = normalizedVersions.find((version) => version.id === activeId) || normalizedVersions[0];

    window.localStorage.setItem(RESUME_VERSIONS_STORAGE_KEY, JSON.stringify(normalizedVersions));
    window.localStorage.setItem(LEGACY_DRAFT_STORAGE_KEY, JSON.stringify(active?.draft || defaultDraft));
    window.localStorage.setItem(SELECTED_TEMPLATE_STORAGE_KEY, active?.metadata.selectedTemplateId || "modern-tech");
    if (active?.id) window.localStorage.setItem(ACTIVE_RESUME_VERSION_STORAGE_KEY, active.id);

    return normalizedVersions;
  }

  async function persistVersions(input: ResumeVersion[], options: { manual: boolean; updateStateFromServer: boolean }) {
    const normalizedVersions = writeVersionsToLocalStorage(input);
    const payload = JSON.stringify({ versions: normalizedVersions });

    if (!authUser) {
      setCloudStatus("local");
      if (options.manual) setSaveStatus(pick(locale, studioCopy.versions.saved));
      return;
    }

    if (!options.manual && payload === lastSyncedPayloadRef.current) {
      return;
    }

    setIsCloudSaving(true);
    try {
      const response = await fetch("/api/resume-versions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload
      });

      if (!response.ok) throw new Error("Cloud sync failed");

      lastSyncedPayloadRef.current = payload;
      const data = await response.json().catch(() => ({}));

      if (options.updateStateFromServer) {
        const syncedVersions = normalizeResumeVersions(data.versions || normalizedVersions, pick(locale, studioCopy.versions.defaultName));
        versionsRef.current = syncedVersions;
        setVersions(syncedVersions);
      }

      setCloudStatus("account");
      if (options.manual) setSaveStatus(pick(locale, studioCopy.versions.savedToAccount));
    } catch {
      setCloudStatus("local");
      if (options.manual) setSaveStatus(pick(locale, studioCopy.versions.savedLocallySyncFailed));
    } finally {
      setIsCloudSaving(false);
    }
  }

  async function saveDraft() {
    await persistVersions(versionsRef.current, { manual: true, updateStateFromServer: true });
  }

  function printPage() {
    window.print();
  }

  async function exportPdf(kind: "resume" | "cover" | "kit") {
    const fileName = sanitizeFileName(activeVersion?.name || draft.targetRole || draft.fullName);
    const input = {
      draft,
      metadata,
      locale,
      templateId: metadata.selectedTemplateId,
      atsScore,
      jobMatch,
      missingKeywords,
      fileName
    };

    const canExport = await recordPdfExport();
    if (!canExport) return;

    if (kind === "resume") exportResumePdf(input);
    if (kind === "cover") exportCoverLetterPdf(input);
    if (kind === "kit") exportApplicationKitPdf(input);

    setServerUsage((current) => ({ ...current, pdfExportsThisMonth: current.pdfExportsThisMonth + 1 }));
  }

  async function recordPdfExport() {
    try {
      const response = await fetch("/api/usage/pdf-export", { method: "POST" });
      if (response.ok) return true;
      const data = await response.json().catch(() => ({}));
      setSaveStatus(data.error || pick(locale, planCopy.limitReached));
      return false;
    } catch {
      return true;
    }
  }

  async function exportApplicationKit() {
    const kitText = buildApplicationKitText({
      draft,
      metadata,
      locale,
      atsScore,
      jobMatch,
      missingKeywords
    });
    const blob = new Blob([kitText], { type: "text/plain;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFileName(activeVersion?.name || draft.targetRole)}-application-kit.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    if (authUser && activeVersion) {
      await fetch("/api/application-kits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: activeVersion.id, title: activeVersion.name, content: kitText, snapshot: activeVersion })
      }).catch(() => null);
    }

    setSaveStatus(pick(locale, studioCopy.versions.exported));
  }

  async function analyzeJobMatch() {
    if (!activeVersion) return;

    setJobAnalysisError("");
    setIsAnalyzingJob(true);

    try {
      const response = await fetch("/api/ai/job-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          draft,
          metadata,
          versionName: activeVersion.name
        })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Job match analysis failed");
      }
      const data = (await response.json()) as JobMatchAnalysis;
      setJobAnalyses((current) => ({ ...current, [activeVersion.id]: data }));
      setServerUsage((current) => ({ ...current, aiJobAnalysesThisMonth: current.aiJobAnalysesThisMonth + 1 }));
    } catch (error) {
      setJobAnalysisError(error instanceof Error ? error.message : t("aiError"));
    } finally {
      setIsAnalyzingJob(false);
    }
  }

  function createOptimizedVersionFromAnalysis() {
    if (!activeVersion || !jobAnalysis) return;

    if (!canCreateMoreVersions) {
      setSaveStatus(pick(locale, planCopy.limitReached));
      return;
    }

    const optimizedDraft = buildOptimizedDraftFromAnalysis(draft, jobAnalysis);
    const optimized = createResumeVersion({
      name: `${activeVersion.name} ${pick(locale, studioCopy.versions.optimizedSuffix)}`.trim(),
      draft: optimizedDraft,
      metadata
    });

    setVersions((current) => {
      const next = [...current, optimized];
      versionsRef.current = next;
      return next;
    });
    activeVersionIdRef.current = optimized.id;
    setActiveVersionId(optimized.id);
    setJobAnalyses((current) => ({
      ...current,
      [optimized.id]: {
        ...jobAnalysis,
        matchScore: Math.max(jobAnalysis.matchScore, getJobMatch(optimizedDraft)),
        source: jobAnalysis.source
      }
    }));
    setActiveStage("optimize");
    setActiveTab("ats");
    setSaveStatus(pick(locale, studioCopy.versions.optimizedCreated));
  }


  function goToNextQuestion(sectionId: keyof ResumeDraft) {
    const currentIndex = interviewQuestions.findIndex((question) => question.id === sectionId);
    const nextQuestion = interviewQuestions[currentIndex + 1];
    if (nextQuestion) setExpandedId(nextQuestion.id);
  }

  function sendToAI(promptOverride?: string) {
    const prompt = promptOverride || chatInput;
    const currentValue = draft[currentQuestion.id];
    if (!prompt.trim() && !currentValue?.trim()) return;

    setError("");
    const userMessage: ChatMessage = { role: "user", content: prompt || pick(locale, currentQuestion.title) };
    setMessages((current) => [...current, userMessage]);
    setChatInput("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            sectionId: currentQuestion.id,
            section: pick(locale, currentQuestion.title),
            prompt,
            currentValue,
            draft,
            metadata,
            versionName: activeVersion?.name || pick(locale, studioCopy.versions.defaultName)
          })
        });

        if (!response.ok) throw new Error("AI request failed");
        const data = (await response.json()) as AiChatResponse;

        if (data.suggestedValue?.trim()) {
          updateField(currentQuestion.id, data.suggestedValue.trim());
        }

        setMessages((current) => [...current, { role: "assistant", content: data.reply, source: data.source }]);
      } catch {
        setError(t("aiError"));
      }
    });
  }

  const workspaceIntro = getWorkspaceIntro(locale, view);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <section className="mb-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <Badge tone="primary">{workspaceIntro.eyebrow}</Badge>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{workspaceIntro.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{workspaceIntro.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Link href="/studio" locale={locale} className={cn("focus-ring rounded-xl border px-3 py-2 text-xs font-bold transition", view === "studio" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary")}>{workspaceIntro.studio}</Link>
          <Link href="/studio/job" locale={locale} className={cn("focus-ring rounded-xl border px-3 py-2 text-xs font-bold transition", view === "job" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary")}>{workspaceIntro.job}</Link>
          <Link href="/studio/versions" locale={locale} className={cn("focus-ring rounded-xl border px-3 py-2 text-xs font-bold transition", view === "versions" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary")}>{workspaceIntro.versions}</Link>
        </div>
      </section>

      <TopWorkspaceBar
        locale={locale}
        progress={progress}
        atsScore={atsScore}
        jobMatch={jobMatch}
        missingCount={missingKeywords.length}
        activeStage={activeStage}
        onStageChange={changeWorkflowStage}
        onSave={saveDraft}
        onPrint={printPage}
        onExportResumePdf={() => void exportPdf("resume")}
        onExportCoverPdf={() => void exportPdf("cover")}
        onExportKitPdf={() => void exportPdf("kit")}
        onExportKit={exportApplicationKit}
        saveLabel={authUser ? pick(locale, studioCopy.versions.saveToAccount) : common("saveDraft")}
        printLabel={common("print")}
        exportResumeLabel={pick(locale, studioCopy.pdf.resume)}
        exportCoverLabel={pick(locale, studioCopy.pdf.cover)}
        exportKitPdfLabel={pick(locale, studioCopy.pdf.kitPdf)}
        exportKitLabel={pick(locale, studioCopy.versions.exportKit)}
        exportTemplateLabel={pick(locale, studioCopy.pdf.template)}
        exportTemplateHint={pick(locale, studioCopy.pdf.templateHint)}
        selectedTemplateId={metadata.selectedTemplateId}
        onTemplateChange={(templateId) => updateMetadata("selectedTemplateId", templateId)}
        cloudLabel={cloudStatus === "account" ? pick(locale, studioCopy.versions.savedToAccount) : pick(locale, studioCopy.versions.localOnly)}
        isCloudSaving={isCloudSaving}
        planLabel={`${pick(locale, planCopy.currentPlan)}: ${pick(locale, activePlan.name)}`}
      />

      {saveStatus && <p className="no-print mt-3 text-xs font-semibold text-success">{saveStatus}</p>}

      {view === "studio" && (
        <div className="mt-5 grid min-h-[calc(100vh-260px)] gap-5 xl:grid-cols-2">
          <InterviewPanel
            locale={locale}
            draft={draft}
            completed={completed}
            progress={progress}
            expandedId={expandedId}
            setExpandedId={setExpandedId}
            updateField={updateField}
            sendToAI={sendToAI}
            suggestions={suggestions}
            chatInput={chatInput}
            setChatInput={setChatInput}
            isPending={isPending}
            messages={messages}
            error={error}
            goToNextQuestion={goToNextQuestion}
            onSave={saveDraft}
          />

          <OutputPanel
            locale={locale}
            draft={draft}
            metadata={metadata}
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              setActiveStage(tab === "ats" ? "optimize" : tab === "kit" || tab === "cover" || tab === "linkedin" ? "finalize" : "interview");
            }}
            atsScore={atsScore}
            jobMatch={jobMatch}
            missingKeywords={missingKeywords}
            scoreBreakdown={scoreBreakdown}
            jobAnalysis={jobAnalysis}
            isAnalyzingJob={isAnalyzingJob}
            jobAnalysisError={jobAnalysisError}
            onAnalyzeJobMatch={analyzeJobMatch}
            onCreateOptimizedVersion={createOptimizedVersionFromAnalysis}
          />
        </div>
      )}

      {view === "job" && (
        <JobMatchWorkspace
          locale={locale}
          draft={draft}
          metadata={metadata}
          updateField={updateField}
          updateMetadata={updateMetadata}
          atsScore={atsScore}
          jobMatch={jobMatch}
          missingKeywords={missingKeywords}
          scoreBreakdown={scoreBreakdown}
          jobAnalysis={jobAnalysis}
          isAnalyzingJob={isAnalyzingJob}
          jobAnalysisError={jobAnalysisError}
          onAnalyzeJobMatch={analyzeJobMatch}
          onCreateOptimizedVersion={createOptimizedVersionFromAnalysis}
        />
      )}

      {view === "versions" && (
        <VersionsWorkspace
          locale={locale}
          versions={versions}
          activeVersion={activeVersion}
          activeVersionId={activeVersionId}
          setActiveVersionId={selectActiveVersion}
          updateVersionName={updateVersionName}
          updateMetadata={updateMetadata}
          createNewVersion={createNewVersion}
          duplicateActiveVersion={duplicateActiveVersion}
          deleteActiveVersion={deleteActiveVersion}
          canCreateVersion={canCreateMoreVersions}
          planName={pick(locale, activePlan.name)}
          usageText={`${activePlanUsage.resumeVersions}/${activePlan.maxResumeVersions ?? "∞"}`}
          limitReachedLabel={pick(locale, planCopy.limitReached)}
          upgradeLabel={pick(locale, planCopy.upgradeCta)}
          onExportKit={exportApplicationKit}
        />
      )}
    </div>
  );
}

function getWorkspaceIntro(locale: Locale, view: StudioWorkspaceView) {
  const copy = {
    studio: {
      eyebrow: { en: "AI Studio", ar: "استوديو الذكاء الاصطناعي" },
      title: { en: "Build the application while watching the result live.", ar: "ابنِ ملف التقديم وشاهد النتيجة مباشرة." },
      subtitle: { en: "The workspace stays split in two: conversation and guided editing on one side, live resume, ATS, cover letter, and kit output on the other.", ar: "تبقى مساحة العمل مقسومة بوضوح: المحادثة والتحرير الموجّه في جهة، والنتيجة المباشرة وATS وخطاب التقديم في الجهة الأخرى." }
    },
    job: {
      eyebrow: { en: "Job matching", ar: "مطابقة الوظيفة" },
      title: { en: "Compare one job with one resume version.", ar: "قارن وظيفة محددة مع نسخة السيرة الحالية." },
      subtitle: { en: "Paste the job description, add company context, then run a focused match analysis with clear gaps and next actions.", ar: "أضف وصف الوظيفة وسياق الشركة، ثم شغّل تحليل تطابق واضح يعرض الفجوات والخطوات التالية." }
    },
    versions: {
      eyebrow: { en: "Resume versions", ar: "نسخ السيرة" },
      title: { en: "Control every generated version without clutter.", ar: "تحكّم بكل نسخة تم إنشاؤها بدون ازدحام." },
      subtitle: { en: "Create, duplicate, rename, delete, and continue the right version from one dedicated page.", ar: "أنشئ، انسخ، أعد تسمية، احذف، وتابع النسخة المناسبة من صفحة مخصصة وواضحة." }
    }
  } as const;

  return {
    eyebrow: pick(locale, copy[view].eyebrow),
    title: pick(locale, copy[view].title),
    subtitle: pick(locale, copy[view].subtitle),
    studio: locale === "ar" ? "الاستوديو" : "Studio",
    job: locale === "ar" ? "مطابقة الوظيفة" : "Job match",
    versions: locale === "ar" ? "النسخ" : "Versions"
  };
}

function JobMatchWorkspace({ locale, draft, metadata, updateField, updateMetadata, atsScore, jobMatch, missingKeywords, scoreBreakdown, jobAnalysis, isAnalyzingJob, jobAnalysisError, onAnalyzeJobMatch, onCreateOptimizedVersion }: {
  locale: Locale;
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  updateField: (id: keyof ResumeDraft, value: string) => void;
  updateMetadata: <T extends keyof ApplicationMetadata>(field: T, value: ApplicationMetadata[T]) => void;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  scoreBreakdown: ReturnType<typeof getResumeScoreBreakdown>;
  jobAnalysis?: JobMatchAnalysis;
  isAnalyzingJob: boolean;
  jobAnalysisError: string;
  onAnalyzeJobMatch: () => void;
  onCreateOptimizedVersion: () => void;
}) {
  const direction = getTextDirection(locale);
  const labels = locale === "ar" ? {
    jobInfo: "تفاصيل الوظيفة",
    jobInfoBody: "هذه البيانات تساعد النظام على مقارنة السيرة مع الوظيفة المستهدفة بشكل أوضح.",
    company: "اسم الشركة",
    jobUrl: "رابط الوظيفة",
    source: "مصدر الوظيفة",
    recruiter: "مسؤول التوظيف",
    recruiterEmail: "بريد مسؤول التوظيف",
    jobDescription: "وصف الوظيفة",
    notes: "ملاحظات خاصة",
    analyze: "تحليل التطابق",
    placeholder: "الصق وصف الوظيفة هنا: المسؤوليات، المهارات المطلوبة، التقنيات، وسنوات الخبرة..."
  } : {
    jobInfo: "Job details",
    jobInfoBody: "These details help the system compare your resume with the target role more clearly.",
    company: "Company name",
    jobUrl: "Job URL",
    source: "Job source",
    recruiter: "Recruiter",
    recruiterEmail: "Recruiter email",
    jobDescription: "Job description",
    notes: "Private notes",
    analyze: "Analyze match",
    placeholder: "Paste the job description here: responsibilities, required skills, stack, and experience level..."
  };

  return (
    <div className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
      <Card className="p-5">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold">{labels.jobInfo}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{labels.jobInfoBody}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <StudioTextInput label={labels.company} value={metadata.targetCompany} onChange={(value) => updateMetadata("targetCompany", value)} />
          <StudioTextInput label={labels.jobUrl} value={metadata.targetJobUrl} onChange={(value) => updateMetadata("targetJobUrl", value)} />
          <StudioTextInput label={labels.source} value={metadata.jobSource} onChange={(value) => updateMetadata("jobSource", value)} />
          <StudioTextInput label={labels.recruiter} value={metadata.recruiterName} onChange={(value) => updateMetadata("recruiterName", value)} />
          <div className="sm:col-span-2"><StudioTextInput label={labels.recruiterEmail} value={metadata.recruiterEmail} onChange={(value) => updateMetadata("recruiterEmail", value)} /></div>
          <label className="block text-sm font-semibold sm:col-span-2">
            {labels.jobDescription}
            <textarea
              dir={direction}
              value={draft.jobDescription}
              onChange={(event) => updateField("jobDescription", event.target.value)}
              placeholder={labels.placeholder}
              className="focus-ring mt-2 min-h-56 w-full resize-none rounded-2xl border border-border bg-background p-4 text-sm leading-6"
            />
          </label>
          <label className="block text-sm font-semibold sm:col-span-2">
            {labels.notes}
            <textarea
              dir={direction}
              value={metadata.privateNotes}
              onChange={(event) => updateMetadata("privateNotes", event.target.value)}
              className="focus-ring mt-2 min-h-28 w-full resize-none rounded-2xl border border-border bg-background p-4 text-sm leading-6"
            />
          </label>
        </div>
        <Button type="button" className="mt-5 h-11 rounded-xl px-5 font-bold" onClick={onAnalyzeJobMatch} disabled={isAnalyzingJob}>
          <Target className="h-4 w-4" /> {isAnalyzingJob ? (locale === "ar" ? "جاري التحليل..." : "Analyzing...") : labels.analyze}
        </Button>
      </Card>

      <ATSReview
        locale={locale}
        draft={draft}
        atsScore={atsScore}
        jobMatch={jobMatch}
        missingKeywords={missingKeywords}
        scoreBreakdown={scoreBreakdown}
        jobAnalysis={jobAnalysis}
        isAnalyzingJob={isAnalyzingJob}
        jobAnalysisError={jobAnalysisError}
        onAnalyzeJobMatch={onAnalyzeJobMatch}
        onCreateOptimizedVersion={onCreateOptimizedVersion}
      />
    </div>
  );
}

function VersionsWorkspace({ locale, versions, activeVersion, activeVersionId, setActiveVersionId, updateVersionName, updateMetadata, createNewVersion, duplicateActiveVersion, deleteActiveVersion, canCreateVersion, planName, usageText, limitReachedLabel, upgradeLabel, onExportKit }: {
  locale: Locale;
  versions: ResumeVersion[];
  activeVersion?: ResumeVersion;
  activeVersionId: string;
  setActiveVersionId: (id: string) => void;
  updateVersionName: (value: string) => void;
  updateMetadata: <T extends keyof ApplicationMetadata>(field: T, value: ApplicationMetadata[T]) => void;
  createNewVersion: () => void;
  duplicateActiveVersion: () => void;
  deleteActiveVersion: () => void;
  canCreateVersion: boolean;
  planName: string;
  usageText: string;
  limitReachedLabel: string;
  upgradeLabel: string;
  onExportKit: () => void;
}) {
  const labels = locale === "ar" ? {
    active: "النسخة النشطة",
    create: "نسخة جديدة",
    duplicate: "نسخ النسخة",
    delete: "حذف النسخة",
    edit: "تعديل في الاستوديو",
    export: "تصدير الحزمة",
    ats: "ATS",
    match: "تطابق الوظيفة",
    updated: "آخر تعديل"
  } : {
    active: "Active version",
    create: "New version",
    duplicate: "Duplicate",
    delete: "Delete",
    edit: "Edit in Studio",
    export: "Export kit",
    ats: "ATS",
    match: "Job match",
    updated: "Updated"
  };

  return (
    <div className="mt-5 space-y-5">
      <VersionManager
        locale={locale}
        versions={versions}
        activeVersion={activeVersion}
        activeVersionId={activeVersionId}
        setActiveVersionId={setActiveVersionId}
        updateVersionName={updateVersionName}
        updateMetadata={updateMetadata}
        createNewVersion={createNewVersion}
        duplicateActiveVersion={duplicateActiveVersion}
        deleteActiveVersion={deleteActiveVersion}
        canCreateVersion={canCreateVersion}
        planName={planName}
        usageText={usageText}
        limitReachedLabel={limitReachedLabel}
        upgradeLabel={upgradeLabel}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {versions.map((version) => {
          const isActive = version.id === activeVersionId;
          return (
            <Card key={version.id} className={cn("p-5 transition", isActive && "border-primary shadow-lg shadow-primary/10")}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-extrabold">{version.name}</h3>
                    {isActive && <Badge tone="primary">{labels.active}</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{labels.updated}: {new Date(version.updatedAt).toLocaleDateString(locale)}</p>
                </div>
                <button type="button" onClick={() => setActiveVersionId(version.id)} className="focus-ring rounded-xl border border-border px-3 py-2 text-xs font-bold hover:bg-secondary">
                  {labels.active}
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <WorkspaceMetric label={labels.ats} value={`${getAtsScore(version.draft)}/100`} tone="success" />
                <WorkspaceMetric label={labels.match} value={`${getJobMatch(version.draft)}%`} tone="primary" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/studio" locale={locale} onClick={() => setActiveVersionId(version.id)} className="focus-ring inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90">{labels.edit}</Link>
                {isActive && <Button type="button" size="sm" variant="secondary" onClick={duplicateActiveVersion}><Copy className="h-3.5 w-3.5" /> {labels.duplicate}</Button>}
                {isActive && <Button type="button" size="sm" variant="secondary" onClick={onExportKit}><Download className="h-3.5 w-3.5" /> {labels.export}</Button>}
                {isActive && <Button type="button" size="sm" variant="secondary" onClick={deleteActiveVersion}><Trash2 className="h-3.5 w-3.5" /> {labels.delete}</Button>}
              </div>
              {!canCreateVersion && <p className="mt-3 text-xs text-warning">{limitReachedLabel} <Link href="/pricing" locale={locale} className="font-bold underline">{upgradeLabel}</Link></p>}
            </Card>
          );
        })}
      </div>
      <Button type="button" className="h-11 rounded-xl px-5 font-bold" onClick={createNewVersion} disabled={!canCreateVersion}>
        <Plus className="h-4 w-4" /> {labels.create}
      </Button>
    </div>
  );
}

function StudioTextInput({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="focus-ring mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
      />
    </label>
  );
}


function TopWorkspaceBar({ locale, progress, atsScore, jobMatch, missingCount, activeStage, onStageChange, onSave, onPrint, onExportResumePdf, onExportCoverPdf, onExportKitPdf, onExportKit, saveLabel, printLabel, exportResumeLabel, exportCoverLabel, exportKitPdfLabel, exportKitLabel, exportTemplateLabel, exportTemplateHint, selectedTemplateId, onTemplateChange, cloudLabel, isCloudSaving, planLabel }: {
  locale: Locale;
  progress: number;
  atsScore: number;
  jobMatch: number;
  missingCount: number;
  activeStage: WorkflowStage;
  onStageChange: (stage: WorkflowStage) => void;
  onSave: () => void | Promise<void>;
  onPrint: () => void;
  onExportResumePdf: () => void;
  onExportCoverPdf: () => void;
  onExportKitPdf: () => void;
  onExportKit: () => void;
  saveLabel: string;
  printLabel: string;
  exportResumeLabel: string;
  exportCoverLabel: string;
  exportKitPdfLabel: string;
  exportKitLabel: string;
  exportTemplateLabel: string;
  exportTemplateHint: string;
  selectedTemplateId: ResumeTemplateId;
  onTemplateChange: (templateId: ResumeTemplateId) => void;
  cloudLabel: string;
  isCloudSaving: boolean;
  planLabel: string;
}) {
  const t = useTranslations("Studio");
  const steps: Array<{ id: WorkflowStage; label: string; description: string; helper: string }> = [
    { id: "interview", label: t("stepInterview"), description: t("stepInterviewDescription"), helper: t("stepInterviewHelper") },
    { id: "optimize", label: t("stepOptimize"), description: t("stepOptimizeDescription"), helper: t("stepOptimizeHelper") },
    { id: "finalize", label: t("stepFinalize"), description: t("stepFinalizeDescription"), helper: t("stepFinalizeHelper") }
  ];

  return (
    <Card className="no-print p-0">
      <div className="grid gap-4 border-b border-border bg-secondary/40 p-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{planLabel}</Badge>
            <Badge tone={isCloudSaving ? "warning" : "muted"}>{isCloudSaving ? pick(locale, studioCopy.versions.syncing) : cloudLabel}</Badge>
          </div>
          <h2 className="mt-3 text-lg font-bold tracking-tight">{t("workspaceFlowTitle")}</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("workspaceFlowSubtitle")}</p>
        </div>

        <div className="grid gap-2 sm:grid-cols-3" role="tablist" aria-label={t("workspaceFlowTitle")}>
          {steps.map((step, index) => {
            const active = activeStage === step.id;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onStageChange(step.id)}
                className={cn(
                  "focus-ring rounded-2xl border p-3 text-start transition hover:-translate-y-0.5",
                  active ? "border-primary bg-background shadow-sm" : "border-border bg-card/60 hover:border-primary/40"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold", active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>{index + 1}</span>
                  <span className="text-sm font-semibold">{step.label}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{step.description}</p>
                <p className="mt-1 text-[11px] font-medium text-primary">{step.helper}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 p-4 xl:grid-cols-[1fr_auto] xl:items-center">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <WorkspaceMetric label={t("completed")} value={`${progress}%`} tone="primary" />
          <WorkspaceMetric label={t("atsScore")} value={atsScore.toString()} tone="success" />
          <WorkspaceMetric label={t("jobMatch")} value={`${jobMatch}%`} tone="primary" />
          <WorkspaceMetric label={t("missingKeywords")} value={missingCount.toString()} tone={missingCount ? "warning" : "success"} />
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          <Button type="button" size="sm" onClick={onSave}><Save className="h-3.5 w-3.5" /> {saveLabel}</Button>
          <Button type="button" variant="secondary" size="sm" onClick={onPrint}><Printer className="h-3.5 w-3.5" /> {printLabel}</Button>
          <details className="group relative">
            <summary className="focus-ring inline-flex h-9 cursor-pointer list-none items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-xs font-medium transition hover:bg-secondary">
              <Download className="h-3.5 w-3.5" /> {t("exportMenu")}
            </summary>
            <div className="absolute inset-e-0 top-11 z-20 grid min-w-64 gap-1 rounded-xl border border-border bg-card p-2 shadow-xl">
              <label className="px-2 pb-2 text-[11px] font-medium text-muted-foreground">
                {exportTemplateLabel}
                <select
                  value={selectedTemplateId}
                  onChange={(event) => onTemplateChange(normalizeTemplateId(event.target.value))}
                  className="focus-ring mt-1 h-9 w-full rounded-lg border border-border bg-background px-2 text-xs text-foreground"
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>{pick(locale, template.name)}</option>
                  ))}
                </select>
                <span className="mt-1 block text-[10px] font-normal text-muted-foreground">{exportTemplateHint}</span>
              </label>
              <button type="button" onClick={onExportResumePdf} className="rounded-lg px-3 py-2 text-start text-xs font-medium hover:bg-secondary">{exportResumeLabel}</button>
              <button type="button" onClick={onExportCoverPdf} className="rounded-lg px-3 py-2 text-start text-xs font-medium hover:bg-secondary">{exportCoverLabel}</button>
              <button type="button" onClick={onExportKitPdf} className="rounded-lg px-3 py-2 text-start text-xs font-medium hover:bg-secondary">{exportKitPdfLabel}</button>
              <button type="button" onClick={onExportKit} className="rounded-lg px-3 py-2 text-start text-xs font-medium hover:bg-secondary">{exportKitLabel}</button>
            </div>
          </details>
        </div>
      </div>
    </Card>
  );
}

function WorkspaceMetric({ label, value, tone }: { label: string; value: string; tone: "primary" | "success" | "warning" }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn("mt-1 text-lg font-extrabold", tone === "success" && "text-success", tone === "warning" && "text-warning", tone === "primary" && "text-primary")}>{value}</p>
    </div>
  );
}

function VersionManager({
  locale,
  versions,
  activeVersion,
  activeVersionId,
  setActiveVersionId,
  updateVersionName,
  updateMetadata,
  createNewVersion,
  duplicateActiveVersion,
  deleteActiveVersion,
  canCreateVersion,
  planName,
  usageText,
  limitReachedLabel,
  upgradeLabel
}: {
  locale: Locale;
  versions: ResumeVersion[];
  activeVersion?: ResumeVersion;
  activeVersionId: string;
  setActiveVersionId: (id: string) => void;
  updateVersionName: (value: string) => void;
  updateMetadata: <T extends keyof ApplicationMetadata>(field: T, value: ApplicationMetadata[T]) => void;
  createNewVersion: () => void;
  duplicateActiveVersion: () => void;
  deleteActiveVersion: () => void;
  canCreateVersion: boolean;
  planName: string;
  usageText: string;
  limitReachedLabel: string;
  upgradeLabel: string;
}) {
  const copy = studioCopy.versions;
  const metadata = activeVersion?.metadata || emptyApplicationMetadata;
  const activeTemplate = templates.find((template) => template.id === metadata.selectedTemplateId);
  const detailsLabel = locale === "ar" ? "تفاصيل اختيارية" : "Optional details";
  const showLabel = locale === "ar" ? "إظهار / إخفاء" : "Show / hide";

  return (
    <Card className="no-print mt-4 overflow-hidden p-0">
      <details className="group">
        <summary className="focus-ring flex cursor-pointer list-none flex-col gap-3 border-b border-border bg-card p-4 transition hover:bg-secondary/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold">{pick(locale, copy.managerTitle)}</h2>
              <Badge tone="muted">{detailsLabel}</Badge>
              {activeTemplate && <Badge tone="primary">{pick(locale, activeTemplate.name)}</Badge>}
            </div>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, copy.managerDescription)}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge tone="primary">{planName}</Badge>
              <span>{pick(locale, planCopy.resumeVersions)}: {usageText}</span>
              <span>{pick(locale, copy.selectVersion)}: <strong className="text-foreground">{activeVersion?.name || pick(locale, copy.defaultName)}</strong></span>
              {!canCreateVersion && <Link href="/pricing" locale={locale} className="font-semibold text-primary hover:underline">{upgradeLabel}</Link>}
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold text-muted-foreground transition group-open:bg-primary group-open:text-primary-foreground">
            {showLabel}
            <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" />
          </span>
        </summary>

        <div className="grid gap-4 p-4 xl:grid-cols-[0.9fr_1.1fr] xl:items-start">
          <div>
            <div className="grid gap-3 sm:grid-cols-[0.9fr_1.1fr]">
              <label className="text-xs text-muted-foreground">
                {pick(locale, copy.selectVersion)}
                <select
                  value={activeVersionId}
                  onChange={(event) => setActiveVersionId(event.target.value)}
                  className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                >
                  {versions.map((version) => (
                    <option key={version.id} value={version.id}>{version.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-muted-foreground">
                {pick(locale, copy.versionName)}
                <input
                  value={activeVersion?.name || ""}
                  onChange={(event) => updateVersionName(event.target.value)}
                  className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={createNewVersion} disabled={!canCreateVersion}><Plus className="h-3.5 w-3.5" /> {pick(locale, copy.newVersion)}</Button>
              <Button type="button" size="sm" variant="secondary" onClick={duplicateActiveVersion} disabled={!canCreateVersion}><Copy className="h-3.5 w-3.5" /> {pick(locale, copy.duplicateVersion)}</Button>
              <Button type="button" size="sm" variant="secondary" onClick={deleteActiveVersion}><Trash2 className="h-3.5 w-3.5" /> {pick(locale, copy.deleteVersion)}</Button>
              {!canCreateVersion && <p className="basis-full text-xs text-warning">{limitReachedLabel}</p>}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-xs text-muted-foreground">
              {pick(locale, copy.targetCompany)}
              <input
                value={metadata.targetCompany}
                onChange={(event) => updateMetadata("targetCompany", event.target.value)}
                placeholder={pick(locale, copy.companyPlaceholder)}
                className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              />
            </label>
            <label className="text-xs text-muted-foreground">
              {pick(locale, copy.targetJobUrl)}
              <input
                value={metadata.targetJobUrl}
                onChange={(event) => updateMetadata("targetJobUrl", event.target.value)}
                placeholder={pick(locale, copy.jobUrlPlaceholder)}
                className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              />
            </label>
            <label className="text-xs text-muted-foreground md:col-span-2">
              {pick(locale, studioCopy.templates.selectedTemplate)}
              <select
                value={metadata.selectedTemplateId}
                onChange={(event) => updateMetadata("selectedTemplateId", normalizeTemplateId(event.target.value))}
                className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>{pick(locale, template.name)}</option>
                ))}
              </select>
              {activeTemplate && <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{pick(locale, activeTemplate.description)}</p>}
            </label>

            <div className="rounded-2xl border border-border bg-background/50 p-3 md:col-span-2">
              <div className="mb-3">
                <h3 className="text-xs font-semibold text-foreground">{pick(locale, copy.trackingTitle)}</h3>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{pick(locale, copy.trackingDescription)}</p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.applicationStatus)}
                  <select
                    value={metadata.applicationStatus}
                    onChange={(event) => updateMetadata("applicationStatus", event.target.value as ApplicationStatus)}
                    className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                  >
                    {applicationStatuses.map((status) => (
                      <option key={status} value={status}>{pick(locale, applicationStatusLabels[status])}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.jobSource)}
                  <input
                    value={metadata.jobSource}
                    onChange={(event) => updateMetadata("jobSource", event.target.value)}
                    placeholder={pick(locale, copy.jobSourcePlaceholder)}
                    className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
                  />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.appliedDate)}
                  <input type="date" value={metadata.appliedDate} onChange={(event) => updateMetadata("appliedDate", event.target.value)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.interviewDate)}
                  <input type="date" value={metadata.interviewDate} onChange={(event) => updateMetadata("interviewDate", event.target.value)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.followUpDate)}
                  <input type="date" value={metadata.followUpDate} onChange={(event) => updateMetadata("followUpDate", event.target.value)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.recruiterName)}
                  <input value={metadata.recruiterName} onChange={(event) => updateMetadata("recruiterName", event.target.value)} placeholder={pick(locale, copy.recruiterNamePlaceholder)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.recruiterEmail)}
                  <input type="email" value={metadata.recruiterEmail} onChange={(event) => updateMetadata("recruiterEmail", event.target.value)} placeholder={pick(locale, copy.recruiterEmailPlaceholder)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  {pick(locale, copy.nextAction)}
                  <input value={metadata.nextAction} onChange={(event) => updateMetadata("nextAction", event.target.value)} placeholder={pick(locale, copy.nextActionPlaceholder)} className="focus-ring mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground" />
                </label>
              </div>
            </div>
            <label className="text-xs text-muted-foreground md:col-span-2">
              {pick(locale, copy.privateNotes)}
              <textarea
                value={metadata.privateNotes}
                onChange={(event) => updateMetadata("privateNotes", event.target.value)}
                placeholder={pick(locale, copy.notesPlaceholder)}
                className="focus-ring mt-1 min-h-20 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm leading-6 text-foreground"
              />
            </label>
          </div>
        </div>
      </details>
    </Card>
  );
}

function InterviewPanel({ locale, draft, completed, progress, expandedId, setExpandedId, updateField, sendToAI, suggestions, chatInput, setChatInput, isPending, messages, error, goToNextQuestion, onSave }: {
  locale: Locale;
  draft: ResumeDraft;
  completed: number;
  progress: number;
  expandedId: keyof ResumeDraft;
  setExpandedId: (id: keyof ResumeDraft) => void;
  updateField: (id: keyof ResumeDraft, value: string) => void;
  sendToAI: (prompt?: string) => void;
  suggestions: string[];
  chatInput: string;
  setChatInput: (value: string) => void;
  isPending: boolean;
  messages: ChatMessage[];
  error: string;
  goToNextQuestion: (sectionId: keyof ResumeDraft) => void;
  onSave: () => void | Promise<void>;
}) {
  const t = useTranslations("Studio");
  const direction = getTextDirection(locale);

  return (
    <Card className="flex max-h-[calc(100vh-245px)] min-h-180 flex-col overflow-hidden">
      <div className="border-b border-border p-5">
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">{t("interviewTitle")}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("interviewSubtitle")}</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{completed} / {interviewQuestions.length} {t("completed")}</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {interviewQuestions.map((question) => {
          const Icon = iconMap[question.icon as keyof typeof iconMap];
          const isExpanded = expandedId === question.id;
          const value = draft[question.id];
          const completedQuestion = value.trim().length > 0;
          return (
            <div key={question.id} className={cn("rounded-xl border transition", isExpanded ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30")}>
              <button type="button" onClick={() => setExpandedId(question.id)} className="flex w-full items-center gap-3 p-4 text-start">
                <Icon className={cn("h-5 w-5 shrink-0", completedQuestion ? "text-primary" : "text-muted-foreground")} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{pick(locale, question.title)}</span>
                    {completedQuestion && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
                  </div>
                  {value && !isExpanded && <p className="mt-0.5 truncate text-xs text-muted-foreground">{value}</p>}
                </div>
                {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>
              {isExpanded && (
                <div className="space-y-3 px-4 pb-4">
                  <p className="text-xs leading-5 text-muted-foreground">{pick(locale, question.helper)}</p>
                  <textarea
                    spellCheck
                    dir={direction}
                    className="focus-ring min-h-36 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm leading-6"
                    placeholder={pick(locale, question.placeholder)}
                    value={value}
                    onChange={(event) => updateField(question.id, event.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={async () => { await onSave(); goToNextQuestion(question.id); }}>{t("saveAndContinue")}</Button>
                    <Button type="button" size="sm" variant="secondary" onClick={() => { void onSave(); }}><Save className="h-3.5 w-3.5" /> {t("saveAnswer")}</Button>
                    <Button type="button" size="sm" variant="secondary" disabled={isPending} onClick={() => sendToAI(`${pick(locale, studioCopy.improveCurrentSection)}: ${value}`)}>
                      <Sparkles className="h-3.5 w-3.5" /> {t("improve")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-border p-5 no-print">
        <div className="relative">
          <input
            value={chatInput}
            onChange={(event) => setChatInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendToAI();
            }}
            placeholder={t("chatPlaceholder")}
            className="focus-ring h-11 w-full rounded-lg border border-border bg-background px-4 pe-12 text-sm"
          />
          <button type="button" onClick={() => sendToAI()} disabled={isPending} className="absolute inset-e-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
            <Send className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => sendToAI(suggestion)} className="focus-ring rounded-md bg-secondary px-3 py-1.5 text-xs transition hover:bg-accent">
              {suggestion}
            </button>
          ))}
        </div>
        <div className="mt-3 max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border bg-background p-3 text-xs leading-5">
          {messages.length === 0 && <div className="text-muted-foreground">{pick(locale, studioCopy.assistantGreeting)}</div>}
          {messages.slice(-4).map((message, index) => (
            <div key={`${message.role}-${index}`} className={cn(message.role === "assistant" ? "text-foreground" : "text-muted-foreground")}>
              <strong>{message.role === "assistant" ? pick(locale, studioCopy.assistantName) : pick(locale, studioCopy.userName)}:</strong> {message.content}
              {message.source && <div className="mt-1 text-[10px] text-muted-foreground">{message.source === "gemini" ? t("sourceGemini") : t("sourceLocal")}</div>}
            </div>
          ))}
          {isPending && <div className="text-muted-foreground">{pick(locale, studioCopy.generating)}</div>}
          {error && <div className="text-destructive">{error}</div>}
        </div>
      </div>
    </Card>
  );
}

function OutputPanel({ locale, draft, metadata, activeTab, setActiveTab, atsScore, jobMatch, missingKeywords, scoreBreakdown, jobAnalysis, isAnalyzingJob, jobAnalysisError, onAnalyzeJobMatch, onCreateOptimizedVersion }: {
  locale: Locale;
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  activeTab: OutputTab;
  setActiveTab: (tab: OutputTab) => void;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  scoreBreakdown: ReturnType<typeof getResumeScoreBreakdown>;
  jobAnalysis?: JobMatchAnalysis;
  isAnalyzingJob: boolean;
  jobAnalysisError: string;
  onAnalyzeJobMatch: () => void;
  onCreateOptimizedVersion: () => void;
}) {
  const t = useTranslations("Studio");
  const tabs: { id: OutputTab; label: string; icon: LucideIcon }[] = [
    { id: "resume", label: t("resume"), icon: FileText },
    { id: "linkedin", label: t("linkedin"), icon: Linkedin },
    { id: "cover", label: t("cover"), icon: Mail },
    { id: "ats", label: t("ats"), icon: Shield },
    { id: "kit", label: t("kit"), icon: Briefcase }
  ];

  return (
    <Card className="flex max-h-[calc(100vh-245px)] min-h-180 flex-col overflow-hidden">
      <div className="space-y-4 border-b border-border p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold">{t("livePreview")}</h2>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Circle className="h-2 w-2 fill-success text-success" />
              <span>{t("autoUpdated")}</span>
            </div>
          </div>
          <Badge tone="primary">{templates.find((template) => template.id === metadata.selectedTemplateId)?.name[locale] || metadata.selectedTemplateId}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1.5 sm:grid-cols-3 xl:grid-cols-5" role="tablist" aria-label={t("livePreview")}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "focus-ring flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2 text-[11px] font-medium leading-tight transition sm:text-xs",
                activeTab === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-card hover:text-foreground"
              )}
            >
              <tab.icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === "resume" && <ResumePreview locale={locale} draft={draft} templateId={metadata.selectedTemplateId} />}
        {activeTab === "linkedin" && <LinkedInPreview locale={locale} draft={draft} />}
        {activeTab === "cover" && <CoverLetterPreview locale={locale} draft={draft} metadata={metadata} />}
        {activeTab === "ats" && <ATSReview locale={locale} draft={draft} atsScore={atsScore} jobMatch={jobMatch} missingKeywords={missingKeywords} scoreBreakdown={scoreBreakdown} jobAnalysis={jobAnalysis} isAnalyzingJob={isAnalyzingJob} jobAnalysisError={jobAnalysisError} onAnalyzeJobMatch={onAnalyzeJobMatch} onCreateOptimizedVersion={onCreateOptimizedVersion} />}
        {activeTab === "kit" && <ApplicationKitPreview locale={locale} draft={draft} metadata={metadata} atsScore={atsScore} jobMatch={jobMatch} missingKeywords={missingKeywords} />}
      </div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground no-print">
        {t("bottomStatus")} <span className="text-primary">{tabs.map((tab) => tab.label).join(" • ")}</span>
      </div>
    </Card>
  );
}

function ResumePreview({ locale, draft, templateId }: { locale: Locale; draft: ResumeDraft; templateId: ResumeTemplateId }) {
  return (
    <div className="mx-auto max-w-[210mm]">
      <ResumeTemplatePreview locale={locale} draft={draft} templateId={templateId} printArea />
    </div>
  );
}

function LinkedInPreview({ locale, draft }: { locale: Locale; draft: ResumeDraft }) {
  const copy = studioCopy.linkedin;
  const variants = buildLinkedInVariants(draft, locale);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {variants.map((variant) => (
        <Card key={variant.id} className="p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{pick(locale, variant.title)}</h3>
            <Badge tone="primary">{pick(locale, copy.headline)}</Badge>
          </div>
          <p className="text-sm font-medium">{variant.headline}</p>
          <h4 className="mb-2 mt-5 text-xs font-semibold text-muted-foreground">{pick(locale, copy.about)}</h4>
          <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{variant.about}</p>
        </Card>
      ))}
      <Card className="border-primary/20 bg-primary/5 p-5">
        <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{pick(locale, copy.aiSuggestions)}</h4>
        <ul className="space-y-1 text-xs leading-5 text-muted-foreground"><li>• {pick(locale, copy.suggestionOne)}</li><li>• {pick(locale, copy.suggestionTwo)}</li></ul>
      </Card>
    </div>
  );
}

function CoverLetterPreview({ locale, draft, metadata }: { locale: Locale; draft: ResumeDraft; metadata: ApplicationMetadata }) {
  const copy = studioCopy.cover;
  const company = metadata.targetCompany.trim() || pick(locale, copy.companyPlaceholder);
  const paragraphs = buildCoverLetterParagraphs(draft, metadata, locale);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">{pick(locale, copy.companyName)}</p>
          <p className="mt-1 text-sm font-medium">{company}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{pick(locale, copy.role)}</p>
          <p className="mt-1 text-sm font-medium">{draft.targetRole}</p>
        </div>
        {metadata.targetJobUrl && (
          <a href={metadata.targetJobUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-primary sm:col-span-2">
            <ExternalLink className="h-3.5 w-3.5" /> {metadata.targetJobUrl}
          </a>
        )}
      </Card>
      <Card className="p-6"><div className="space-y-4 whitespace-pre-line text-sm leading-7 text-muted-foreground" dir={getTextDirection(locale)}>{paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></Card>
    </div>
  );
}

function ApplicationKitPreview({ locale, draft, metadata, atsScore, jobMatch, missingKeywords }: {
  locale: Locale;
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
}) {
  const copy = studioCopy.kit;
  const company = metadata.targetCompany.trim() || pick(locale, copy.noCompany);
  const linkedInVariants = buildLinkedInVariants(draft, locale);
  const primaryLinkedIn = linkedInVariants[0];

  return (
    <div className="print-area mx-auto max-w-3xl space-y-4" dir={getTextDirection(locale)}>
      <Card className="overflow-hidden">
        <div className="bg-[#071A33] p-6 text-white">
          <Badge tone="primary" className="bg-white/10 text-white">{pick(locale, copy.title)}</Badge>
          <h3 className="mt-3 text-2xl font-bold">{draft.targetRole}</h3>
          <p className="mt-2 text-sm leading-6 text-white/70">{pick(locale, copy.subtitle)}</p>
        </div>
        <div className="grid gap-4 p-6 md:grid-cols-2">
          <KitBlock title={pick(locale, copy.target)}>
            <p>{company}</p>
            <p className="text-muted-foreground">{metadata.targetJobUrl || pick(locale, copy.noJobUrl)}</p>
            <p className="text-muted-foreground">{pick(locale, applicationStatusLabels[metadata.applicationStatus])}{metadata.followUpDate ? ` • ${metadata.followUpDate}` : ""}</p>
          </KitBlock>
          <KitBlock title={pick(locale, copy.resumeReadiness)}>
            <p>{pick(locale, copy.atsLabel)}: {atsScore}/100</p>
            <p className="text-muted-foreground">{pick(locale, copy.jobMatchLabel)}: {jobMatch}% • {pick(locale, copy.missingLabel)}: {missingKeywords.length}</p>
          </KitBlock>
          <KitBlock title={pick(locale, copy.linkedinAngle)}>
            <p>{primaryLinkedIn?.headline}</p>
            <p className="text-muted-foreground">{draft.linkedin}</p>
          </KitBlock>
          <KitBlock title={pick(locale, copy.coverLetter)}>
            <p>{draft.fullName}</p>
            <p className="text-muted-foreground">{draft.email} • {draft.phone}</p>
          </KitBlock>
        </div>
      </Card>

      <Card className="p-6">
        <h4 className="mb-4 text-sm font-semibold">{pick(locale, copy.nextActions)}</h4>
        <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
          {copy.actions.map((action) => <li key={pick(locale, action)}>• {pick(locale, action)}</li>)}
        </ul>
      </Card>
    </div>
  );
}

function KitBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4 text-sm leading-6">
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h4>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function ATSReview({ locale, draft, atsScore, jobMatch, missingKeywords, scoreBreakdown, jobAnalysis, isAnalyzingJob, jobAnalysisError, onAnalyzeJobMatch, onCreateOptimizedVersion }: {
  locale: Locale;
  draft: ResumeDraft;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  scoreBreakdown: ReturnType<typeof getResumeScoreBreakdown>;
  jobAnalysis?: JobMatchAnalysis;
  isAnalyzingJob: boolean;
  jobAnalysisError: string;
  onAnalyzeJobMatch: () => void;
  onCreateOptimizedVersion: () => void;
}) {
  const t = useTranslations("Studio");
  const copy = studioCopy.ats;
  const issues = useMemo(() => detectWritingIssues(`${draft.targetRole} ${draft.projects} ${draft.achievements}`), [draft]);
  const keywordInsights = useMemo(() => getKeywordInsights(draft), [draft]);
  const targetKeywords = useMemo(() => getTargetKeywords(draft), [draft]);
  const weakBullets = useMemo(() => findWeakBullets(draft), [draft]);
  const rewriteExample = useMemo(() => buildRewriteExample(draft, locale), [draft, locale]);
  const beforeAfter = useMemo(() => buildBeforeAfterSuggestions(draft, locale), [draft, locale]);
  const recruiterReadiness = useMemo(() => getRecruiterReadiness(draft), [draft]);
  const checklist = [
    { label: pick(locale, copy.checklist[0]), ok: Boolean(draft.fullName && draft.email && draft.phone) },
    { label: pick(locale, copy.checklist[1]), ok: true },
    { label: pick(locale, copy.checklist[2]), ok: /\d/.test(draft.achievements) },
    { label: pick(locale, copy.checklist[3]), ok: draft.skills.length > 10 },
    { label: pick(locale, copy.checklist[4]), ok: draft.education.length > 4 },
    { label: pick(locale, copy.checklist[5]), ok: missingKeywords.length <= Math.max(1, Math.ceil(targetKeywords.length * 0.25)) }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard label={t("atsScore")} value={`${atsScore}`} hint={pick(locale, copy.scoreHint)} />
        <ScoreCard label={t("jobMatch")} value={`${jobMatch}%`} hint={pick(locale, copy.matchHint)} />
        <ScoreCard label={t("missingKeywords")} value={`${missingKeywords.length}`} hint={pick(locale, copy.missingHint)} tone="warning" />
      </div>

      <Card className="p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-semibold">{pick(locale, copy.scoreBreakdown)}</h3>
          <Badge tone={scoreBreakdown.score >= 80 ? "success" : "warning"}>{scoreBreakdown.score}/100</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricBar label={pick(locale, copy.structure)} value={scoreBreakdown.structure} />
          <MetricBar label={pick(locale, copy.keywordCoverage)} value={scoreBreakdown.keywordCoverage} />
          <MetricBar label={pick(locale, copy.measurableImpact)} value={scoreBreakdown.measurableImpact} />
          <MetricBar label={pick(locale, copy.contactQuality)} value={scoreBreakdown.contact} />
        </div>
      </Card>

      <RecruiterReadinessCard locale={locale} readiness={recruiterReadiness} />

      <JobMatchAnalysisCard
        locale={locale}
        analysis={jobAnalysis}
        isAnalyzing={isAnalyzingJob}
        error={jobAnalysisError}
        onAnalyze={onAnalyzeJobMatch}
        onCreateOptimizedVersion={onCreateOptimizedVersion}
      />

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.jobKeywordMap)}</h3>
        <div className="flex flex-wrap gap-2">
          {keywordInsights.map((item) => (
            <Badge key={item.keyword} tone={item.present ? "success" : "warning"}>
              {item.present ? "✓" : "!"} {item.keyword}
            </Badge>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{pick(locale, copy.keywordMapHint)}</p>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.structureChecklist)}</h3>
        <div className="space-y-2.5">
          {checklist.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-xs", item.ok ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{item.ok ? "✓" : "!"}</span>
              <span className="text-xs">{item.label}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.missingKeywords)}</h3>
        <div className="flex flex-wrap gap-2">
          {missingKeywords.length ? missingKeywords.map((keyword) => <Badge key={keyword} tone="warning">{keyword}</Badge>) : <Badge tone="success">{pick(locale, copy.noCriticalGaps)}</Badge>}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.writingSignals)}</h3>
        <div className="space-y-2">
          {issues.length ? issues.map((issue) => (
            <div key={issue.label} className="rounded-lg border border-border bg-secondary/50 p-3">
              <div className="flex items-center justify-between gap-3">
                <Badge tone={issue.severity === "high" ? "warning" : "muted"}>{issue.label}</Badge>
                <span className="text-[10px] uppercase text-muted-foreground">{issue.severity}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">{issue.suggestion}</p>
            </div>
          )) : <Badge tone="success">{pick(locale, copy.noIssues)}</Badge>}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.weakBullets)}</h3>
        {weakBullets.length ? (
          <div className="space-y-2">
            {weakBullets.map((bullet) => <p key={bullet} className="rounded-lg bg-secondary p-3 text-xs leading-5 text-muted-foreground">{bullet}</p>)}
          </div>
        ) : (
          <Badge tone="success">{pick(locale, copy.noWeakBullets)}</Badge>
        )}
        <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{pick(locale, copy.rewriteExample)}</h4>
          <p className="text-xs leading-5 text-muted-foreground">{rewriteExample}</p>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">{pick(locale, copy.beforeAfter)}</h3>
        <div className="space-y-3">
          {beforeAfter.map((item) => (
            <div key={item.id} className="grid gap-3 rounded-xl border border-border bg-background p-3 md:grid-cols-[1fr_1fr]">
              <div>
                <Badge tone="muted">{pick(locale, copy.before)}</Badge>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.before}</p>
              </div>
              <div>
                <Badge tone="success">{pick(locale, copy.after)}</Badge>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.after}</p>
                <p className="mt-2 text-[10px] text-primary">{pick(locale, item.reason)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="border-primary/20 bg-primary/5 p-5">
        <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{pick(locale, copy.recommendations)}</h4>
        <ul className="space-y-2 text-xs leading-5 text-muted-foreground">{copy.recommendationsList.map((item) => <li key={pick(locale, item)}>• {pick(locale, item)}</li>)}</ul>
      </Card>
    </div>
  );
}

function RecruiterReadinessCard({ locale, readiness }: { locale: Locale; readiness: ReturnType<typeof getRecruiterReadiness> }) {
  const copy = studioCopy.ats;
  const riskLabels = locale === "ar"
    ? readiness.risks.map((risk) => translateRiskToArabic(risk))
    : readiness.risks;

  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold">{pick(locale, copy.recruiterReadiness)}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, copy.recruiterReadinessHint)}</p>
        </div>
        <Badge tone={readiness.risks.length ? "warning" : "success"}>{readiness.risks.length ? pick(locale, copy.riskSignals) : pick(locale, copy.noIssues)}</Badge>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <MetricBar label={pick(locale, copy.evidenceScore)} value={readiness.evidenceScore} />
        <MetricBar label={pick(locale, copy.formattingScore)} value={readiness.formattingScore} />
        <MetricBar label={pick(locale, copy.recruiterScanScore)} value={readiness.recruiterScanScore} />
        <MetricBar label={pick(locale, copy.keywordContextScore)} value={readiness.keywordContextScore} />
      </div>
      {riskLabels.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {riskLabels.map((risk) => <Badge key={risk} tone="warning">{risk}</Badge>)}
        </div>
      )}
    </Card>
  );
}

function translateRiskToArabic(risk: string) {
  const map: Record<string, string> = {
    "Missing measurable proof in achievements": "تحتاج إنجازاتك إلى أرقام ودليل أقوى",
    "Target job description is too short for strong matching": "الوصف الوظيفي قصير ولا يكفي لمطابقة قوية",
    "Generic phrasing reduces recruiter trust": "الصياغة العامة تقلل ثقة مسؤول التوظيف",
    "Important keywords need stronger context": "الكلمات المهمة تحتاج سياقًا أقوى",
    "Some sections may be too dense for fast scanning": "بعض الأقسام كثيفة وتحتاج اختصارًا"
  };
  return map[risk] || risk;
}

function JobMatchAnalysisCard({ locale, analysis, isAnalyzing, error, onAnalyze, onCreateOptimizedVersion }: {
  locale: Locale;
  analysis?: JobMatchAnalysis;
  isAnalyzing: boolean;
  error: string;
  onAnalyze: () => void;
  onCreateOptimizedVersion: () => void;
}) {
  const copy = studioCopy.ats;
  const canCreateOptimization = !analysis || analysis.matchScore < 98 || analysis.gaps.length > 0;
  const noOptimizationNeeded = locale === "ar" ? "النتيجة قوية جدًا؛ لا توجد حاجة لإنشاء نسخة محسّنة وهمية." : "This version is already strong; no fake optimization is needed.";

  return (
    <Card className="border-primary/20 bg-primary/5 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4 text-primary" /> {pick(locale, copy.aiJobMatchTitle)}</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{pick(locale, copy.aiJobMatchDescription)}</p>
        </div>
        <Button className="py-5" type="button" size="sm" onClick={onAnalyze} disabled={isAnalyzing}>
          <Sparkles className="h-3.5 w-3.5" /> {isAnalyzing ? pick(locale, copy.analyzingJob) : pick(locale, copy.runAiJobMatch)}
        </Button>
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

      {analysis && (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[0.7fr_0.3fr]">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h4 className="text-xs font-semibold">{pick(locale, copy.matchSummary)}</h4>
                <Badge tone={analysis.source === "gemini" ? "primary" : "muted"}>{analysis.source}</Badge>
              </div>
              <p className="text-xs leading-6 text-muted-foreground">{analysis.summary}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <div className="text-3xl font-bold text-primary">{analysis.matchScore}%</div>
              <p className="mt-1 text-xs text-muted-foreground">{pick(locale, copy.matchHint)}</p>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <RequirementList title={pick(locale, copy.mustHave)} items={analysis.mustHave} evidenceLabel={pick(locale, copy.evidence)} />
            <RequirementList title={pick(locale, copy.niceToHave)} items={analysis.niceToHave} evidenceLabel={pick(locale, copy.evidence)} />
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <h4 className="mb-3 text-xs font-semibold">{pick(locale, copy.gaps)}</h4>
              <div className="space-y-2">
                {analysis.gaps.length ? analysis.gaps.map((gap) => (
                  <div key={`${gap.label}-${gap.severity}`} className="rounded-lg bg-secondary/60 p-3">
                    <div className="mb-1 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium">{gap.label}</span>
                      <Badge tone={gap.severity === "high" ? "warning" : "muted"}>{gap.severity}</Badge>
                    </div>
                    <p className="text-xs leading-5 text-muted-foreground">{gap.recommendation}</p>
                  </div>
                )) : <Badge tone="success">{pick(locale, copy.noGaps)}</Badge>}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4">
              <h4 className="mb-3 text-xs font-semibold">{pick(locale, copy.suggestedBullets)}</h4>
              <ul className="space-y-2 text-xs leading-5 text-muted-foreground">
                {analysis.suggestedBullets.map((bullet) => <li key={bullet}>• {bullet}</li>)}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <h4 className="mb-2 text-xs font-semibold">{pick(locale, copy.tailoredSummary)}</h4>
            <p className="text-xs leading-6 text-muted-foreground">{analysis.tailoredSummary}</p>
            {canCreateOptimization ? (
              <Button type="button" size="sm" className="mt-4" onClick={onCreateOptimizedVersion}>
                <Copy className="h-3.5 w-3.5" /> {pick(locale, copy.createOptimizedVersion)}
              </Button>
            ) : (
              <p className="mt-4 rounded-lg bg-success/10 p-3 text-xs leading-5 text-success">{noOptimizationNeeded}</p>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

function RequirementList({ title, items, evidenceLabel }: { title: string; items: JobMatchAnalysis["mustHave"]; evidenceLabel: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h4 className="mb-3 text-xs font-semibold">{title}</h4>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={`${item.priority}-${item.label}`} className="rounded-lg bg-secondary/60 p-3">
            <div className="mb-1 flex items-center justify-between gap-3">
              <span className="text-xs font-medium">{item.label}</span>
              <Badge tone={item.present ? "success" : "warning"}>{item.present ? "✓" : "!"}</Badge>
            </div>
            <p className="text-[11px] leading-5 text-muted-foreground"><span className="font-medium text-foreground">{evidenceLabel}:</span> {item.evidence}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


function ScoreCard({ label, value, hint, tone = "success" }: { label: string; value: string; hint: string; tone?: "success" | "warning" }) {
  return <Card className="p-5 text-center"><div className={cn("mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-4", tone === "success" ? "border-success text-success" : "border-warning text-warning")}><span className="text-xl font-bold">{value}</span></div><h4 className="text-xs font-semibold">{label}</h4><p className="mt-1 text-[10px] text-muted-foreground">{hint}</p></Card>;
}

function MetricBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function readPreferredTemplateIdFromBrowser() {
  const params = new URLSearchParams(window.location.search);
  const requestedTemplate = params.get("template");
  const storedTemplate = window.localStorage.getItem(SELECTED_TEMPLATE_STORAGE_KEY);
  const selectedTemplateId = normalizeTemplateId(requestedTemplate || storedTemplate);
  window.localStorage.setItem(SELECTED_TEMPLATE_STORAGE_KEY, selectedTemplateId);
  return selectedTemplateId;
}

function buildOptimizedDraftFromAnalysis(draft: ResumeDraft, analysis: JobMatchAnalysis): ResumeDraft {
  const missingKeywords = getMissingKeywords(draft);
  const keywordsToAdd = missingKeywords.slice(0, 8);
  const gapKeywords = analysis.gaps.map((gap) => gap.label).slice(0, 4);
  const focusedKeywords = uniqueTextItems([...keywordsToAdd, ...gapKeywords]);
  const suggestedBullets = analysis.suggestedBullets.map((item) => normalizeBullet(item));
  const currentAchievements = draft.achievements.trim();
  const skills = uniqueTextItems([draft.skills, ...focusedKeywords]).join(", ");
  const keywordContext = focusedKeywords.length
    ? "Target keywords now reflected in this version: " + focusedKeywords.join(", ") + "."
    : "";

  return normalizeResumeDraft({
    ...draft,
    skills: skills || draft.skills,
    achievements: [currentAchievements, ...suggestedBullets].filter(Boolean).join("\n"),
    careerGoal: [analysis.tailoredSummary, keywordContext].filter(Boolean).join("\n")
  });
}

function normalizeBullet(value: string) {
  const clean = value.trim().replace(/^[-•\s]+/, "");
  return clean ? "- " + clean : "";
}

function uniqueTextItems(items: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items.flatMap((value) => value.split(/[,\n]+/))) {
    const clean = item.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }

  return result;
}

function sanitizeFileName(value: string) {
  const clean = value.trim().replace(/[^a-z0-9\u0600-\u06FF-_]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").toLowerCase();
  return clean || "applykit";
}
