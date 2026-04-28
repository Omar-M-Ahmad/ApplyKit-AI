"use client";

import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Code,
  Download,
  FileText,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Printer,
  Rocket,
  Save,
  Send,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  User
} from "lucide-react";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Locale } from "@/i18n/routing";
import { interviewQuestions, studioCopy } from "@/lib/content";
import { buildRewriteExample, buildSummary, defaultDraft, detectWritingIssues, findWeakBullets, getAtsScore, getCompletedCount, getInitials, getJobMatch, getKeywordInsights, getMissingKeywords, getResumeScoreBreakdown, getTargetKeywords } from "@/lib/resume";
import type { AiChatResponse, ChatMessage, OutputTab, ResumeDraft } from "@/lib/types";
import { getTextDirection, pick } from "@/lib/types";
import { cn } from "@/lib/utils";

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

export function StudioWorkspace({ locale }: { locale: Locale }) {
  const t = useTranslations("Studio");
  const common = useTranslations("Common");
  const [draft, setDraft] = useState<ResumeDraft>(defaultDraft);
  const [expandedId, setExpandedId] = useState<keyof ResumeDraft>("fullName");
  const [activeTab, setActiveTab] = useState<OutputTab>("resume");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [isPending, startTransition] = useTransition();

  const completed = getCompletedCount(draft);
  const progress = Math.round((completed / interviewQuestions.length) * 100);
  const atsScore = getAtsScore(draft);
  const jobMatch = getJobMatch(draft);
  const missingKeywords = getMissingKeywords(draft);
  const scoreBreakdown = getResumeScoreBreakdown(draft);
  const currentQuestion = interviewQuestions.find((question) => question.id === expandedId) || interviewQuestions[0];
  const suggestions = studioCopy.suggestions.map((suggestion) => pick(locale, suggestion));

  useEffect(() => {
    const stored = window.localStorage.getItem("applykit-draft");
    if (stored) {
      try {
        setDraft({ ...defaultDraft, ...JSON.parse(stored) });
      } catch {
        setDraft(defaultDraft);
      }
    }
  }, []);

  function updateField(id: keyof ResumeDraft, value: string) {
    setDraft((current) => ({ ...current, [id]: value }));
    setSaveStatus("");
  }

  function saveDraft() {
    window.localStorage.setItem("applykit-draft", JSON.stringify(draft));
    setSaveStatus(pick(locale, studioCopy.savedDraft));
  }

  function printPage() {
    window.print();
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
            draft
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

  return (
    <div className="mx-auto max-w-375 px-4 py-5 sm:px-6 lg:px-8">
      <TopWorkspaceBar
        locale={locale}
        progress={progress}
        atsScore={atsScore}
        jobMatch={jobMatch}
        missingCount={missingKeywords.length}
        onSave={saveDraft}
        onPrint={printPage}
        saveLabel={common("saveDraft")}
        printLabel={common("print")}
        exportLabel={common("exportPdf")}
      />
      {saveStatus && <p className="no-print mt-3 text-xs text-success">{saveStatus}</p>}

      <div className="mt-5 grid min-h-[calc(100vh-185px)] gap-5 lg:grid-cols-[0.42fr_0.58fr]">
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
        />

        <OutputPanel
          locale={locale}
          draft={draft}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          atsScore={atsScore}
          jobMatch={jobMatch}
          missingKeywords={missingKeywords}
          scoreBreakdown={scoreBreakdown}
        />
      </div>
    </div>
  );
}

function TopWorkspaceBar({ locale, progress, atsScore, jobMatch, missingCount, onSave, onPrint, saveLabel, printLabel, exportLabel }: {
  locale: Locale;
  progress: number;
  atsScore: number;
  jobMatch: number;
  missingCount: number;
  onSave: () => void;
  onPrint: () => void;
  saveLabel: string;
  printLabel: string;
  exportLabel: string;
}) {
  const t = useTranslations("Studio");
  const steps = [t("stepInterview"), t("stepOptimize"), t("stepFinalize")];

  return (
    <Card className="no-print flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-[10px]", index === 0 ? "bg-primary text-primary-foreground" : "bg-card")}>{index + 1}</span>
            {step}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="success">{t("atsScore")}: {atsScore}</Badge>
        <Badge tone="primary">{t("jobMatch")}: {jobMatch}%</Badge>
        <Badge tone={missingCount ? "warning" : "success"}>{t("missingKeywords")}: {missingCount}</Badge>
        <Button type="button" variant="secondary" size="sm" onClick={onSave}><Save className="h-3.5 w-3.5" /> {saveLabel}</Button>
        <Button type="button" variant="secondary" size="sm" onClick={onPrint}><Printer className="h-3.5 w-3.5" /> {printLabel}</Button>
        <Button type="button" size="sm" onClick={onPrint}><Download className="h-3.5 w-3.5" /> {exportLabel}</Button>
      </div>
      <span className="sr-only">{locale}</span>
      <span className="sr-only">{progress}</span>
    </Card>
  );
}

function InterviewPanel({ locale, draft, completed, progress, expandedId, setExpandedId, updateField, sendToAI, suggestions, chatInput, setChatInput, isPending, messages, error, goToNextQuestion }: {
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
}) {
  const t = useTranslations("Studio");
  const direction = getTextDirection(locale);

  return (
    <Card className="flex max-h-[calc(100vh-185px)] min-h-180 flex-col overflow-hidden">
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
                    <Button type="button" size="sm" onClick={() => goToNextQuestion(question.id)}>{t("continue")}</Button>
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

function OutputPanel({ locale, draft, activeTab, setActiveTab, atsScore, jobMatch, missingKeywords, scoreBreakdown }: {
  locale: Locale;
  draft: ResumeDraft;
  activeTab: OutputTab;
  setActiveTab: (tab: OutputTab) => void;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  scoreBreakdown: ReturnType<typeof getResumeScoreBreakdown>;
}) {
  const t = useTranslations("Studio");
  const tabs: { id: OutputTab; label: string; icon: typeof FileText }[] = [
    { id: "resume", label: t("resume"), icon: FileText },
    { id: "linkedin", label: t("linkedin"), icon: Linkedin },
    { id: "cover", label: t("cover"), icon: Mail },
    { id: "ats", label: t("ats"), icon: Shield }
  ];

  return (
    <Card className="flex max-h-[calc(100vh-185px)] min-h-180 flex-col overflow-hidden">
      <div className="border-b border-border grid grid-cols-[0.34fr_0.66fr] p-4 xl:items-center">
        <div className="grid grid-cols-1 space-y-2">
          <h2 className="text-base font-semibold">{t("livePreview")}</h2>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Circle className="h-2 w-2 fill-success text-success" />
            <span>{t("autoUpdated")}</span>
          </div>
        </div>
        <div className="flex gap-1 rounded-lg bg-secondary p-1">
          {tabs.map((tab) => (
            <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={cn("focus-ring flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition", activeTab === tab.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <tab.icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === "resume" && <ResumePreview locale={locale} draft={draft} />}
        {activeTab === "linkedin" && <LinkedInPreview locale={locale} draft={draft} />}
        {activeTab === "cover" && <CoverLetterPreview locale={locale} draft={draft} />}
        {activeTab === "ats" && <ATSReview locale={locale} draft={draft} atsScore={atsScore} jobMatch={jobMatch} missingKeywords={missingKeywords} scoreBreakdown={scoreBreakdown} />}
      </div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground no-print">
        {t("bottomStatus")} <span className="text-primary">Resume • LinkedIn • Cover Letter • ATS Review</span>
      </div>
    </Card>
  );
}

function ResumePreview({ locale, draft }: { locale: Locale; draft: ResumeDraft }) {
  const summary = buildSummary(draft, locale);
  const skills = draft.skills.split(",").map((skill) => skill.trim()).filter(Boolean).slice(0, 9);
  const copy = studioCopy.resume;

  return (
    <div className="mx-auto max-w-[210mm]">
      <div className="print-area overflow-hidden rounded-xl border border-border bg-card paper-shadow" dir={getTextDirection(locale)}>
        <div className="flex min-h-180">
          <aside className="w-1/3 bg-[#071A33] p-6 text-white">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-2xl font-semibold">{getInitials(draft.fullName)}</div>
            <h1 className="text-xl font-bold">{draft.fullName}</h1>
            <p className="mt-1 text-sm text-white/70">{draft.targetRole}</p>
            <SectionTitle light>{pick(locale, copy.contact)}</SectionTitle>
            <div className="space-y-2 text-xs text-white/80">
              <p>{draft.location}</p>
              <p>{draft.email}</p>
              <p>{draft.phone}</p>
              <p>{draft.linkedin}</p>
            </div>
            <SectionTitle light>{pick(locale, copy.skills)}</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => <span key={skill} className="rounded bg-white/10 px-2 py-1 text-[10px]">{skill}</span>)}
            </div>
          </aside>
          <main className="flex-1 space-y-5 p-6">
            <section>
              <SectionTitle>{pick(locale, copy.summary)}</SectionTitle>
              <p className="text-xs leading-6 text-muted-foreground">{summary}</p>
            </section>
            <section>
              <SectionTitle>{pick(locale, copy.experience)}</SectionTitle>
              <ExperienceItem title={draft.targetRole} company={pick(locale, copy.currentCompany)} years="2021 - Present" bullets={copy.bullets.map((bullet) => pick(locale, bullet))} />
              <ExperienceItem title={pick(locale, copy.previousTitle)} company={pick(locale, copy.previousCompany)} years="2018 - 2021" bullets={copy.previousBullets.map((bullet) => pick(locale, bullet))} />
            </section>
            <section>
              <SectionTitle>{pick(locale, copy.projects)}</SectionTitle>
              <p className="text-xs leading-6 text-muted-foreground">{draft.projects}</p>
            </section>
            <section>
              <SectionTitle>{pick(locale, copy.education)}</SectionTitle>
              <p className="text-xs leading-6 text-muted-foreground">{draft.education}</p>
            </section>
            <Badge tone="success"><Shield className="h-3.5 w-3.5" /> {pick(locale, copy.atsReady)}</Badge>
          </main>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <h3 className={cn("mb-2 mt-5 border-b pb-1 text-sm font-semibold", light ? "border-white/20 text-white/60" : "border-primary text-foreground")}>{children}</h3>;
}

function ExperienceItem({ title, company, years, bullets }: { title: string; company: string; years: string; bullets: string[] }) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between gap-3">
        <h4 className="text-xs font-semibold">{title}</h4>
        <span className="text-[10px] text-muted-foreground">{years}</span>
      </div>
      <p className="mb-2 text-[10px] text-primary">{company}</p>
      <ul className="space-y-1 text-[10px] leading-5 text-muted-foreground">
        {bullets.map((bullet) => <li key={bullet} className="flex gap-2"><span className="mt-1 text-primary">•</span><span>{bullet}</span></li>)}
      </ul>
    </div>
  );
}

function LinkedInPreview({ locale, draft }: { locale: Locale; draft: ResumeDraft }) {
  const copy = studioCopy.linkedin;
  const skillDelimiter = { en: ", ", ar: "، " }[locale];
  const skills = draft.skills.split(",").map((skill) => skill.trim()).filter(Boolean).slice(0, 3).join(skillDelimiter);
  const about = {
    en: `I build scalable digital products with ${draft.experience} of experience. I focus on turning requirements into production-ready systems, improving performance, and creating maintainable solutions.\n\nSelected impact: ${draft.achievements}`,
    ar: `أعمل على بناء منتجات رقمية قابلة للتوسع بخبرة ${draft.experience}. أركز على تحويل المتطلبات إلى أنظمة إنتاجية واضحة، وتحسين الأداء، وبناء حلول عملية قابلة للصيانة.\n\nأبرز إنجازاتي: ${draft.achievements}`
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="p-6"><h3 className="mb-3 text-sm font-semibold">{pick(locale, copy.headline)}</h3><p className="text-sm">{draft.targetRole} | {skills} | {pick(locale, copy.headlineSuffix)}</p></Card>
      <Card className="p-6"><h3 className="mb-3 text-sm font-semibold">{pick(locale, copy.about)}</h3><p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{about[locale]}</p></Card>
      <Card className="border-primary/20 bg-primary/5 p-5"><h4 className="mb-2 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{pick(locale, copy.aiSuggestions)}</h4><ul className="space-y-1 text-xs leading-5 text-muted-foreground"><li>• {pick(locale, copy.suggestionOne)}</li><li>• {pick(locale, copy.suggestionTwo)}</li></ul></Card>
    </div>
  );
}

function CoverLetterPreview({ locale, draft }: { locale: Locale; draft: ResumeDraft }) {
  const copy = studioCopy.cover;
  const paragraphs = {
    en: [
      pick(locale, copy.greeting),
      `I am writing to express my interest in the ${draft.targetRole} role. I bring ${draft.experience} of experience building scalable applications, with a focus on ${draft.skills}.`,
      `Selected impact includes: ${draft.achievements}. I believe this experience can bring clear value to your team.`,
      `${pick(locale, copy.closing)}\n${draft.fullName}`
    ],
    ar: [
      pick(locale, copy.greeting),
      `أكتب للتعبير عن اهتمامي بدور ${draft.targetRole}. أمتلك خبرة ${draft.experience} في بناء تطبيقات قابلة للتوسع، مع تركيز على ${draft.skills}.`,
      `من أبرز إنجازاتي: ${draft.achievements}. أرى أن هذه الخبرة يمكن أن تضيف قيمة واضحة للفريق.`,
      `${pick(locale, copy.closing)}\n${draft.fullName}`
    ]
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="grid gap-4 p-6 sm:grid-cols-2">
        <label className="text-xs text-muted-foreground">{pick(locale, copy.companyName)}<input className="focus-ring mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm" placeholder={pick(locale, copy.companyPlaceholder)} /></label>
        <label className="text-xs text-muted-foreground">{pick(locale, copy.role)}<input className="focus-ring mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm" defaultValue={draft.targetRole} /></label>
      </Card>
      <Card className="p-6"><div className="space-y-4 whitespace-pre-line text-sm leading-7 text-muted-foreground" dir={getTextDirection(locale)}>{paragraphs[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></Card>
    </div>
  );
}

function ATSReview({ locale, draft, atsScore, jobMatch, missingKeywords, scoreBreakdown }: {
  locale: Locale;
  draft: ResumeDraft;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  scoreBreakdown: ReturnType<typeof getResumeScoreBreakdown>;
}) {
  const t = useTranslations("Studio");
  const copy = studioCopy.ats;
  const issues = useMemo(() => detectWritingIssues(`${draft.targetRole} ${draft.projects} ${draft.achievements}`), [draft]);
  const keywordInsights = useMemo(() => getKeywordInsights(draft), [draft]);
  const targetKeywords = useMemo(() => getTargetKeywords(draft), [draft]);
  const weakBullets = useMemo(() => findWeakBullets(draft), [draft]);
  const rewriteExample = useMemo(() => buildRewriteExample(draft, locale), [draft, locale]);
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

      <Card className="border-primary/20 bg-primary/5 p-5">
        <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{pick(locale, copy.recommendations)}</h4>
        <ul className="space-y-2 text-xs leading-5 text-muted-foreground">{copy.recommendationsList.map((item) => <li key={pick(locale, item)}>• {pick(locale, item)}</li>)}</ul>
      </Card>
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
