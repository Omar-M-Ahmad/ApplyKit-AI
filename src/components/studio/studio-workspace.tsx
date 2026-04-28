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
  Linkedin,
  Mail,
  Printer,
  Rocket,
  Save,
  Send,
  Shield,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Locale } from "@/i18n/routing";
import { interviewQuestions } from "@/lib/content";
import { buildSummary, defaultDraft, detectWritingIssues, getAtsScore, getCompletedCount, getJobMatch, getMissingKeywords } from "@/lib/resume";
import type { ChatMessage, OutputTab, ResumeDraft } from "@/lib/types";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

const iconMap = {
  briefcase: Briefcase,
  clock: Clock,
  code: Code,
  rocket: Rocket,
  globe: Globe,
  fileText: FileText,
  trendingUp: TrendingUp,
  target: Target
};

export function StudioWorkspace({ locale }: { locale: Locale }) {
  const t = useTranslations("Studio");
  const common = useTranslations("Common");
  const [draft, setDraft] = useState<ResumeDraft>(defaultDraft);
  const [expandedId, setExpandedId] = useState<string>("jobDescription");
  const [activeTab, setActiveTab] = useState<OutputTab>("resume");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const completed = getCompletedCount(draft);
  const progress = Math.round((completed / interviewQuestions.length) * 100);
  const atsScore = getAtsScore(draft);
  const jobMatch = getJobMatch(draft);
  const missingKeywords = getMissingKeywords(draft);
  const currentQuestion = interviewQuestions.find((question) => question.id === expandedId) || interviewQuestions[0];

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
  }

  function saveDraft() {
    window.localStorage.setItem("applykit-draft", JSON.stringify(draft));
  }

  function printPage() {
    window.print();
  }

  function sendToAI(promptOverride?: string) {
    const prompt = promptOverride || chatInput;
    if (!prompt.trim() && !draft[currentQuestion.id as keyof ResumeDraft]?.trim()) return;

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
            section: pick(locale, currentQuestion.title),
            prompt,
            currentValue: draft[currentQuestion.id as keyof ResumeDraft],
            draft
          })
        });

        if (!response.ok) throw new Error("AI request failed");
        const data = (await response.json()) as { reply: string; source: "gemini" | "local" };
        setMessages((current) => [...current, { role: "assistant", content: data.reply, source: data.source }]);
      } catch {
        setError(t("aiError"));
      }
    });
  }

  const suggestions = locale === "ar"
    ? ["اجعلها أكثر ملاءمة لـ ATS", "اجعلها أكثر إيجازًا", "أضف تأثيرًا قابلًا للقياس", "ترجمها للإنجليزية"]
    : ["Make it more ATS-friendly", "Make it more concise", "Add measurable impact", "Translate to Arabic"];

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

      <div className={cn("mt-5 grid min-h-[calc(100vh-185px)] gap-5 lg:grid-cols-[0.42fr_0.58fr]", locale === "ar" && "lg:[&>*:first-child]:order-2")}>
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
        />

        <OutputPanel
          locale={locale}
          draft={draft}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          atsScore={atsScore}
          jobMatch={jobMatch}
          missingKeywords={missingKeywords}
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

function InterviewPanel({ locale, draft, completed, progress, expandedId, setExpandedId, updateField, sendToAI, suggestions, chatInput, setChatInput, isPending, messages, error }: {
  locale: Locale;
  draft: ResumeDraft;
  completed: number;
  progress: number;
  expandedId: string;
  setExpandedId: (id: string) => void;
  updateField: (id: keyof ResumeDraft, value: string) => void;
  sendToAI: (prompt?: string) => void;
  suggestions: string[];
  chatInput: string;
  setChatInput: (value: string) => void;
  isPending: boolean;
  messages: ChatMessage[];
  error: string;
}) {
  const t = useTranslations("Studio");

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
          const value = draft[question.id as keyof ResumeDraft];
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
                    className="focus-ring min-h-44 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm leading-6"
                    placeholder={pick(locale, question.placeholder)}
                    value={value}
                    onChange={(event) => updateField(question.id as keyof ResumeDraft, event.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" size="sm">{t("continue")}</Button>
                    <Button type="button" size="sm" variant="secondary" disabled={isPending} onClick={() => sendToAI(`${locale === "ar" ? "حسن هذا القسم" : "Improve this section"}: ${value}`)}>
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
          <button type="button" onClick={() => sendToAI()} disabled={isPending} className="absolute inset-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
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
        {(messages.length > 0 || error || isPending) && (
          <div className="mt-3 max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border bg-background p-3 text-xs leading-5">
            {messages.slice(-4).map((message, index) => (
              <div key={`${message.role}-${index}`} className={cn(message.role === "assistant" ? "text-foreground" : "text-muted-foreground")}>
                <strong>{message.role === "assistant" ? "AI" : "You"}:</strong> {message.content}
                {message.source && <div className="mt-1 text-[10px] text-muted-foreground">{message.source === "gemini" ? t("sourceGemini") : t("sourceLocal")}</div>}
              </div>
            ))}
            {isPending && <div className="text-muted-foreground">{locale === "ar" ? "جاري التوليد..." : "Generating..."}</div>}
            {error && <div className="text-destructive">{error}</div>}
          </div>
        )}
      </div>
    </Card>
  );
}

function OutputPanel({ locale, draft, activeTab, setActiveTab, atsScore, jobMatch, missingKeywords }: {
  locale: Locale;
  draft: ResumeDraft;
  activeTab: OutputTab;
  setActiveTab: (tab: OutputTab) => void;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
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
      <div className="flex flex-col gap-3 border-b border-border p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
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
        {activeTab === "ats" && <ATSReview locale={locale} draft={draft} atsScore={atsScore} jobMatch={jobMatch} missingKeywords={missingKeywords} />}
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
  const isAr = locale === "ar";

  return (
    <div className="mx-auto max-w-[210mm]">
      <div className="print-area overflow-hidden rounded-xl border border-border bg-card paper-shadow" dir={isAr ? "rtl" : "ltr"}>
        <div className="flex min-h-180">
          <aside className="w-1/3 bg-[#071A33] p-6 text-white">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 text-2xl font-semibold">AC</div>
            <h1 className="text-xl font-bold">{isAr ? "أرجون شوهان" : "Arjun Chauhan"}</h1>
            <p className="mt-1 text-sm text-white/70">{isAr ? "مهندس برمجيات أول" : draft.targetRole}</p>
            <SectionTitle light>{isAr ? "التواصل" : "Contact"}</SectionTitle>
            <div className="space-y-2 text-xs text-white/80">
              <p>San Francisco, CA</p>
              <p>arjun@example.com</p>
              <p>+1 (555) 123-4567</p>
              <p>linkedin.com/in/arjun</p>
            </div>
            <SectionTitle light>{isAr ? "المهارات" : "Skills"}</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => <span key={skill} className="rounded bg-white/10 px-2 py-1 text-[10px]">{skill}</span>)}
            </div>
          </aside>
          <main className="flex-1 space-y-5 p-6">
            <section>
              <SectionTitle>{isAr ? "الملخص المهني" : "Professional Summary"}</SectionTitle>
              <p className="text-xs leading-6 text-muted-foreground">{summary}</p>
            </section>
            <section>
              <SectionTitle>{isAr ? "الخبرة العملية" : "Experience"}</SectionTitle>
              <ExperienceItem title={isAr ? "مهندس برمجيات أول" : draft.targetRole} company={isAr ? "شركة تيك كورب" : "TechCorp Inc."} years="2021 - Present" bullets={[
                isAr ? "قاد تطوير منصة SaaS لإدارة المشاريع تخدم أكثر من 10,000 مستخدم." : "Led development of TaskFlow, a project management SaaS serving 10,000+ users.",
                isAr ? "حسّن أداء API بنسبة 40% باستخدام caching وتحسين الاستعلامات." : "Improved API performance by 40% through caching and query optimization.",
                isAr ? "أشرف على 3 مهندسين مبتدئين ووضع معايير جودة للكود." : "Mentored 3 junior engineers and established code quality standards."
              ]} />
              <ExperienceItem title={isAr ? "مهندس برمجيات" : "Software Engineer"} company="StartupXYZ" years="2018 - 2021" bullets={[
                isAr ? "بنى أداة أتمتة قللت وقت النشر بنسبة 60%." : "Built deployment automation that reduced release time by 60%.",
                isAr ? "طوّر مكتبة مكونات React مستخدمة في 8 منتجات." : "Developed a React component library used across 8 products."
              ]} />
            </section>
            <section>
              <SectionTitle>{isAr ? "المشاريع" : "Projects"}</SectionTitle>
              <p className="text-xs leading-6 text-muted-foreground">{draft.projects}</p>
            </section>
            <section>
              <SectionTitle>{isAr ? "التعليم" : "Education"}</SectionTitle>
              <div className="flex justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold">{isAr ? "بكالوريوس علوم الحاسب" : "B.S. Computer Science"}</p>
                  <p className="text-primary">{isAr ? "جامعة ستانفورد" : "Stanford University"}</p>
                </div>
                <span className="text-muted-foreground">2014 - 2018</span>
              </div>
            </section>
            <Badge tone="success"><Shield className="h-3.5 w-3.5" /> {isAr ? "جاهز لـ ATS" : "ATS-ready"}</Badge>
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
  const isAr = locale === "ar";
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="p-6"><h3 className="mb-3 text-sm font-semibold">{isAr ? "العنوان" : "Headline"}</h3><p className="text-sm">{isAr ? `مهندس برمجيات أول | ${draft.skills.split(",").slice(0, 3).join("، ")} | بناء منتجات SaaS قابلة للتوسع` : `${draft.targetRole} | ${draft.skills.split(",").slice(0, 3).join(", ")} | Building scalable SaaS products`}</p></Card>
      <Card className="p-6"><h3 className="mb-3 text-sm font-semibold">{isAr ? "نبذة" : "About"}</h3><p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{isAr ? `أعمل على بناء منتجات رقمية قابلة للتوسع بخبرة ${draft.experience}. أركز على تحويل المتطلبات إلى أنظمة إنتاجية واضحة، وتحسين الأداء، وبناء حلول عملية قابلة للصيانة.\n\nأبرز إنجازاتي: ${draft.achievements}` : `I build scalable digital products with ${draft.experience} of experience. I focus on turning requirements into production-ready systems, improving performance, and creating maintainable solutions.\n\nSelected impact: ${draft.achievements}`}</p></Card>
      <Card className="border-primary/20 bg-primary/5 p-5"><h4 className="mb-2 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{isAr ? "اقتراحات AI" : "AI Suggestions"}</h4><ul className="space-y-1 text-xs leading-5 text-muted-foreground"><li>• {isAr ? "أضف كلمات الدور المستهدف لزيادة الظهور." : "Add target role keywords for better visibility."}</li><li>• {isAr ? "أضف دعوة بسيطة للتواصل." : "Add a light call-to-action."}</li></ul></Card>
    </div>
  );
}

function CoverLetterPreview({ locale, draft }: { locale: Locale; draft: ResumeDraft }) {
  const isAr = locale === "ar";
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card className="grid gap-4 p-6 sm:grid-cols-2">
        <label className="text-xs text-muted-foreground">{isAr ? "اسم الشركة" : "Company Name"}<input className="focus-ring mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm" placeholder={isAr ? "مثلاً: شركة أكمي" : "e.g., Acme Corp"} /></label>
        <label className="text-xs text-muted-foreground">{isAr ? "الدور" : "Role"}<input className="focus-ring mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm" defaultValue={draft.targetRole} /></label>
      </Card>
      <Card className="p-6"><div className="space-y-4 text-sm leading-7 text-muted-foreground" dir={isAr ? "rtl" : "ltr"}><p>{isAr ? "عزيزي مدير التوظيف،" : "Dear Hiring Manager,"}</p><p>{isAr ? `أكتب للتعبير عن اهتمامي بدور ${draft.targetRole}. أمتلك خبرة ${draft.experience} في بناء تطبيقات قابلة للتوسع، مع تركيز على ${draft.skills}.` : `I am writing to express my interest in the ${draft.targetRole} role. I bring ${draft.experience} of experience building scalable applications, with a focus on ${draft.skills}.`}</p><p>{isAr ? `من أبرز إنجازاتي: ${draft.achievements}. أرى أن هذه الخبرة يمكن أن تضيف قيمة واضحة للفريق.` : `Selected impact includes: ${draft.achievements}. I believe this experience can bring clear value to your team.`}</p><p>{isAr ? "أطيب التحيات،\nأرجون شوهان" : "Best regards,\nArjun Chauhan"}</p></div></Card>
    </div>
  );
}

function ATSReview({ locale, draft, atsScore, jobMatch, missingKeywords }: { locale: Locale; draft: ResumeDraft; atsScore: number; jobMatch: number; missingKeywords: string[] }) {
  const isAr = locale === "ar";
  const issues = useMemo(() => detectWritingIssues(`${draft.targetRole} ${draft.projects} ${draft.achievements}`), [draft]);
  const checklist = [
    { label: isAr ? "معلومات التواصل" : "Contact information", ok: true },
    { label: isAr ? "ملخص مهني" : "Professional summary", ok: true },
    { label: isAr ? "خبرة مع أرقام" : "Experience with metrics", ok: /\d/.test(draft.achievements) },
    { label: isAr ? "قسم المهارات" : "Skills section", ok: draft.skills.length > 10 },
    { label: isAr ? "التعليم" : "Education", ok: true },
    { label: isAr ? "كلمات الوظيفة" : "Job keywords", ok: missingKeywords.length <= 2 }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard label={isAr ? "درجة ATS" : "ATS Score"} value={`${atsScore}`} hint={isAr ? "بنية قوية" : "Strong structure"} />
        <ScoreCard label={isAr ? "تطابق الوظيفة" : "Job Match"} value={`${jobMatch}%`} hint={isAr ? "توافق جيد" : "Good alignment"} />
        <ScoreCard label={isAr ? "كلمات مفقودة" : "Missing Keywords"} value={`${missingKeywords.length}`} hint={isAr ? "تحتاج انتباه" : "Needs attention"} tone="warning" />
      </div>
      <Card className="p-6"><h3 className="mb-4 text-sm font-semibold">{isAr ? "قائمة التحقق من البنية" : "Structure Checklist"}</h3><div className="space-y-2.5">{checklist.map((item) => <div key={item.label} className="flex items-center gap-3"><span className={cn("flex h-5 w-5 items-center justify-center rounded-full text-xs", item.ok ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{item.ok ? "✓" : "!"}</span><span className="text-xs">{item.label}</span></div>)}</div></Card>
      <Card className="p-6"><h3 className="mb-4 text-sm font-semibold">{isAr ? "الكلمات المفتاحية المفقودة" : "Missing Keywords"}</h3><div className="flex flex-wrap gap-2">{missingKeywords.length ? missingKeywords.map((keyword) => <Badge key={keyword} tone="warning">{keyword}</Badge>) : <Badge tone="success">{isAr ? "لا توجد كلمات أساسية مفقودة" : "No critical keyword gaps"}</Badge>}</div></Card>
      <Card className="p-6"><h3 className="mb-4 text-sm font-semibold">{isAr ? "التدقيق اللغوي" : "Spell & Grammar Signals"}</h3><div className="flex flex-wrap gap-2">{issues.length ? issues.map((issue) => <Badge key={issue} tone="warning">{issue}</Badge>) : <Badge tone="success">{isAr ? "لا توجد مشاكل واضحة" : "No obvious issues"}</Badge>}</div></Card>
      <Card className="border-primary/20 bg-primary/5 p-5"><h4 className="mb-3 flex items-center gap-2 text-xs font-semibold"><Sparkles className="h-4 w-4 text-primary" />{isAr ? "توصيات التحسين" : "Improvement Recommendations"}</h4><ul className="space-y-2 text-xs leading-5 text-muted-foreground"><li>• {isAr ? "أضف ٢–٣ إنجازات قابلة للقياس من آخر دور." : "Add 2–3 more measurable achievements from your recent role."}</li><li>• {isAr ? "أدخل الكلمات المفقودة داخل سياق طبيعي." : "Add missing keywords inside natural context."}</li><li>• {isAr ? "قلل العبارات العامة وزد نتائج واضحة." : "Reduce generic phrases and add clear outcomes."}</li></ul></Card>
    </div>
  );
}

function ScoreCard({ label, value, hint, tone = "success" }: { label: string; value: string; hint: string; tone?: "success" | "warning" }) {
  return <Card className="p-5 text-center"><div className={cn("mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-4", tone === "success" ? "border-success text-success" : "border-warning text-warning")}><span className="text-xl font-bold">{value}</span></div><h4 className="text-xs font-semibold">{label}</h4><p className="mt-1 text-[10px] text-muted-foreground">{hint}</p></Card>;
}
