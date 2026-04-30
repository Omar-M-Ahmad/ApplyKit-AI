import { interviewQuestions } from "./content";
import type {
  ApplicationMetadata,
  BeforeAfterSuggestion,
  JobMatchAnalysis,
  KeywordInsight,
  LinkedInVariant,
  LocalizedText,
  ResumeDraft,
  ResumeScoreBreakdown,
  ResumeTemplateId,
  RecruiterReadiness,
  ResumeVersion,
  WritingIssue
} from "./types";

export const RESUME_VERSIONS_STORAGE_KEY = "applykit-resume-versions";
export const LEGACY_DRAFT_STORAGE_KEY = "applykit-draft";
export const SELECTED_TEMPLATE_STORAGE_KEY = "applykit-selected-template";
export const ACTIVE_RESUME_VERSION_STORAGE_KEY = "applykit-active-resume-version";
export const DEFAULT_TEMPLATE_ID: ResumeTemplateId = "modern-tech";

export const defaultDraft: ResumeDraft = interviewQuestions.reduce((acc, question) => {
  return { ...acc, [question.id]: question.defaultValue };
}, {} as ResumeDraft);

export const emptyApplicationMetadata: ApplicationMetadata = {
  targetCompany: "",
  targetJobUrl: "",
  privateNotes: "",
  selectedTemplateId: DEFAULT_TEMPLATE_ID,
  applicationStatus: "draft",
  followUpDate: "",
  appliedDate: "",
  interviewDate: "",
  recruiterName: "",
  recruiterEmail: "",
  jobSource: "",
  nextAction: ""
};

const defaultRoleKeywords = ["React", "Node.js", "AWS", "CI/CD", "Kubernetes", "Microservices"];
const genericPhrases = ["responsible for", "worked on", "helped with", "participated in", "tasked with"];
const weakActionWords = ["worked", "helped", "assisted", "handled", "made", "did"];
const stopWords = new Set([
  "and", "the", "with", "for", "that", "this", "from", "will", "are", "you", "your", "our", "their", "they", "have", "has", "into", "using", "based", "role", "work", "team", "teams", "experience", "looking", "candidate", "ability", "strong", "good", "years", "senior", "junior",
  "على", "في", "من", "إلى", "عن", "مع", "هذا", "هذه", "ذلك", "التي", "الذي", "خبرة", "فريق", "عمل", "وظيفة", "مطلوب", "مهارات", "سنوات"
]);

export function createResumeVersion({
  name = "Main resume",
  draft = defaultDraft,
  metadata = emptyApplicationMetadata
}: {
  name?: string;
  draft?: Partial<ResumeDraft>;
  metadata?: Partial<ApplicationMetadata>;
} = {}): ResumeVersion {
  const now = new Date().toISOString();

  return {
    id: createId(),
    name,
    createdAt: now,
    updatedAt: now,
    draft: normalizeResumeDraft(draft),
    metadata: normalizeApplicationMetadata(metadata)
  };
}

export function duplicateResumeVersion(version: ResumeVersion, label: string): ResumeVersion {
  return createResumeVersion({
    name: `${version.name} ${label}`.trim(),
    draft: version.draft,
    metadata: version.metadata
  });
}

export function normalizeResumeDraft(input?: Partial<ResumeDraft>): ResumeDraft {
  return interviewQuestions.reduce((acc, question) => {
    const value = input?.[question.id];
    return { ...acc, [question.id]: typeof value === "string" ? value : question.defaultValue };
  }, {} as ResumeDraft);
}

export function normalizeApplicationMetadata(input?: Partial<ApplicationMetadata>): ApplicationMetadata {
  return {
    targetCompany: typeof input?.targetCompany === "string" ? input.targetCompany : "",
    targetJobUrl: typeof input?.targetJobUrl === "string" ? input.targetJobUrl : "",
    privateNotes: typeof input?.privateNotes === "string" ? input.privateNotes : "",
    selectedTemplateId: normalizeTemplateId(input?.selectedTemplateId),
    applicationStatus: normalizeApplicationStatus(input?.applicationStatus),
    followUpDate: typeof input?.followUpDate === "string" ? input.followUpDate : "",
    appliedDate: typeof input?.appliedDate === "string" ? input.appliedDate : "",
    interviewDate: typeof input?.interviewDate === "string" ? input.interviewDate : "",
    recruiterName: typeof input?.recruiterName === "string" ? input.recruiterName : "",
    recruiterEmail: typeof input?.recruiterEmail === "string" ? input.recruiterEmail : "",
    jobSource: typeof input?.jobSource === "string" ? input.jobSource : "",
    nextAction: typeof input?.nextAction === "string" ? input.nextAction : ""
  };
}

export function normalizeApplicationStatus(input: unknown): ApplicationMetadata["applicationStatus"] {
  const statuses: ApplicationMetadata["applicationStatus"][] = ["draft", "saved", "applied", "interviewing", "offer", "rejected"];
  return typeof input === "string" && statuses.includes(input as ApplicationMetadata["applicationStatus"]) ? input as ApplicationMetadata["applicationStatus"] : "draft";
}

export function normalizeTemplateId(input: unknown): ResumeTemplateId {
  const ids: ResumeTemplateId[] = [
    "executive-clean",
    "modern-tech",
    "arabic-professional",
    "compact-ats",
    "fresh-graduate",
    "creative-profile",
    "product-manager",
    "developer-focus"
  ];

  return typeof input === "string" && ids.includes(input as ResumeTemplateId) ? input as ResumeTemplateId : DEFAULT_TEMPLATE_ID;
}

export function normalizeResumeVersions(input: unknown, fallbackName = "Main resume"): ResumeVersion[] {
  if (!Array.isArray(input)) return [createResumeVersion({ name: fallbackName })];

  const versions = input
    .map((item) => normalizeResumeVersion(item, fallbackName))
    .filter(Boolean) as ResumeVersion[];

  return versions.length ? versions : [createResumeVersion({ name: fallbackName })];
}

export function normalizeResumeVersion(input: unknown, fallbackName = "Main resume"): ResumeVersion | null {
  if (!input || typeof input !== "object") return null;

  const raw = input as Partial<ResumeVersion>;
  const now = new Date().toISOString();

  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : createId(),
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name : fallbackName,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
    draft: normalizeResumeDraft(raw.draft),
    metadata: normalizeApplicationMetadata(raw.metadata)
  };
}

export function getCompletedCount(draft: ResumeDraft) {
  return Object.values(draft).filter((value) => value.trim().length > 0).length;
}

export function extractJobKeywords(jobDescription: string) {
  const explicitTech = findKnownTechKeywords(jobDescription);
  const words = jobDescription
    .replace(/[(){}\[\],.;:!?؟،]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 4)
    .filter((word) => !stopWords.has(word.toLowerCase()))
    .filter((word) => !/^\d+$/.test(word));

  const frequency = new Map<string, { label: string; count: number }>();

  for (const word of words) {
    const key = word.toLowerCase();
    const current = frequency.get(key);
    frequency.set(key, { label: current?.label || normalizeKeywordLabel(word), count: (current?.count || 0) + 1 });
  }

  const frequentWords = Array.from(frequency.values())
    .filter((item) => item.count > 1 || /[A-Z]/.test(item.label))
    .sort((a, b) => b.count - a.count)
    .map((item) => item.label)
    .slice(0, 8);

  return uniqueKeywords([...explicitTech, ...frequentWords]).slice(0, 14);
}

export function getTargetKeywords(draft: ResumeDraft) {
  const extracted = extractJobKeywords(draft.jobDescription);
  return extracted.length ? extracted : defaultRoleKeywords;
}

export function getKeywordInsights(draft: ResumeDraft): KeywordInsight[] {
  const resumeText = getSearchableResumeText(draft);
  return getTargetKeywords(draft).map((keyword) => ({
    keyword,
    present: resumeText.includes(keyword.toLowerCase()),
    source: draft.jobDescription.toLowerCase().includes(keyword.toLowerCase()) ? "jobDescription" : "recommended"
  }));
}

export function getMissingKeywords(draft: ResumeDraft) {
  return getKeywordInsights(draft).filter((item) => !item.present).map((item) => item.keyword);
}

export function getResumeScoreBreakdown(draft: ResumeDraft): ResumeScoreBreakdown {
  const completed = Math.round((getCompletedCount(draft) / interviewQuestions.length) * 100);
  const contact = Boolean(draft.fullName && draft.email && draft.phone && draft.linkedin) ? 100 : 55;
  const measurableImpact = /\d|%|percent|users|revenue|cost|time|hours|days|أيام|ساعة|مستخدم|نسبة/.test(draft.achievements) ? 100 : 45;
  const keywords = getTargetKeywords(draft);
  const missing = getMissingKeywords(draft).length;
  const keywordCoverage = keywords.length ? Math.round(((keywords.length - missing) / keywords.length) * 100) : 70;
  const structure = Math.round((completed * 0.5) + (contact * 0.2) + (measurableImpact * 0.15) + (keywordCoverage * 0.15));
  const score = Math.max(35, Math.min(98, Math.round((structure * 0.35) + (keywordCoverage * 0.35) + (measurableImpact * 0.2) + (contact * 0.1))));

  return { score, structure, keywordCoverage, measurableImpact, contact };
}


export function getRecruiterReadiness(draft: ResumeDraft): RecruiterReadiness {
  const searchable = getSearchableResumeText(draft);
  const hasMetrics = /\d|%|percent|users|revenue|cost|time|hours|days|مستخدم|نسبة|ساعة|أيام/.test(draft.achievements);
  const hasJobDescription = draft.jobDescription.trim().length > 80;
  const keywordInsights = getKeywordInsights(draft);
  const presentKeywords = keywordInsights.filter((item) => item.present).length;
  const keywordContextScore = keywordInsights.length ? Math.round((presentKeywords / keywordInsights.length) * 100) : 60;
  const genericCount = genericPhrases.reduce((count, phrase) => count + (searchable.includes(phrase) ? 1 : 0), 0);
  const longSections = [draft.projects, draft.achievements, draft.careerGoal].filter((value) => value.length > 900).length;

  const evidenceScore = hasMetrics ? 88 : 45;
  const formattingScore = Math.max(45, 96 - (longSections * 18) - (genericCount * 8));
  const recruiterScanScore = Math.round((getCompletedCount(draft) / interviewQuestions.length) * 55 + (hasMetrics ? 25 : 0) + (draft.email && draft.phone ? 20 : 0));
  const risks = [
    !hasMetrics ? "Missing measurable proof in achievements" : "",
    !hasJobDescription ? "Target job description is too short for strong matching" : "",
    genericCount ? "Generic phrasing reduces recruiter trust" : "",
    keywordContextScore < 65 ? "Important keywords need stronger context" : "",
    longSections ? "Some sections may be too dense for fast scanning" : ""
  ].filter(Boolean);

  return {
    evidenceScore: Math.min(98, Math.max(20, evidenceScore)),
    formattingScore: Math.min(98, Math.max(20, formattingScore)),
    recruiterScanScore: Math.min(98, Math.max(20, recruiterScanScore)),
    keywordContextScore: Math.min(98, Math.max(20, keywordContextScore)),
    risks
  };
}

export function getAtsScore(draft: ResumeDraft) {
  return getResumeScoreBreakdown(draft).score;
}

export function getJobMatch(draft: ResumeDraft) {
  const breakdown = getResumeScoreBreakdown(draft);
  const hasJobDescription = draft.jobDescription.trim().length > 80;
  const score = Math.round((breakdown.keywordCoverage * 0.65) + (breakdown.measurableImpact * 0.2) + (breakdown.structure * 0.15));
  return Math.max(hasJobDescription ? 35 : 25, Math.min(96, score));
}

export function detectWritingIssues(text: string): WritingIssue[] {
  const issues: WritingIssue[] = [];
  const normalized = text.trim();

  if (/\s{2,}/.test(normalized)) {
    issues.push({ label: "Repeated spaces", severity: "medium", suggestion: "Remove extra spaces to keep parsing clean." });
  }

  if (new RegExp(`\\b(${genericPhrases.join("|")})\\b`, "i").test(normalized)) {
    issues.push({ label: "Generic phrase detected", severity: "high", suggestion: "Replace duties with action + scope + measurable result." });
  }

  if (normalized.length > 0 && !/[.!؟]$/.test(normalized)) {
    issues.push({ label: "Missing ending punctuation", severity: "low", suggestion: "End the sentence cleanly for better readability." });
  }

  if (/\bJavascript\b/.test(normalized)) {
    issues.push({ label: "Use JavaScript casing", severity: "low", suggestion: "Write JavaScript with a capital S." });
  }

  if (/\bnodejs\b/i.test(normalized)) {
    issues.push({ label: "Use Node.js casing", severity: "low", suggestion: "Use the standard Node.js spelling." });
  }

  if (!/\d|%|percent|users|revenue|cost|time|hours|days|مستخدم|نسبة|ساعة|أيام/.test(normalized)) {
    issues.push({ label: "No measurable impact", severity: "high", suggestion: "Add numbers such as users, speed, revenue, cost, time, or team size." });
  }

  return issues;
}

export function findWeakBullets(draft: ResumeDraft) {
  return draft.achievements
    .split(/[\n.;•]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => {
      const lower = item.toLowerCase();
      return weakActionWords.some((word) => lower.startsWith(word) || lower.includes(` ${word} `)) || !/\d|%/.test(item);
    })
    .slice(0, 4);
}

export function buildRewriteExample(draft: ResumeDraft, locale: "en" | "ar") {
  const keyword = getTargetKeywords(draft)[0] || draft.targetRole;
  const project = draft.projects.split(/[,—\n]/)[0]?.trim() || "core product";

  if (locale === "ar") {
    return `حسّنت ${project} باستخدام ${keyword}، مما رفع الأداء بنسبة X% وخفّض وقت التنفيذ بمقدار Y لفريق المنتج.`;
  }

  return `Improved ${project} using ${keyword}, increasing performance by X% and reducing delivery time by Y for the product team.`;
}

export function buildBeforeAfterSuggestions(draft: ResumeDraft, locale: "en" | "ar"): BeforeAfterSuggestion[] {
  const keyword = getTargetKeywords(draft)[0] || draft.targetRole;
  const project = draft.projects.split(/[,—\n]/)[0]?.trim() || (locale === "ar" ? "المشروع الرئيسي" : "core product");
  const weakBullet = findWeakBullets(draft)[0] || (locale === "ar" ? "عملت على تحسين المشروع." : "Worked on improving the project.");

  if (locale === "ar") {
    return [
      {
        id: "achievement-impact",
        before: weakBullet,
        after: `حسّنت ${project} باستخدام ${keyword} وحققت أثرًا قابلًا للقياس مثل رفع الأداء أو تقليل وقت التنفيذ بنسبة محددة.`,
        reason: { en: "Adds measurable impact.", ar: "يحوّل الجملة من مهمة عامة إلى إنجاز قابل للقياس." }
      },
      {
        id: "keyword-context",
        before: `المهارات: ${draft.skills.split(",").slice(0, 3).join("، ")}`,
        after: `استخدمت ${keyword} ضمن ${project} لحل مشكلة عملية مرتبطة بالدور المستهدف ${draft.targetRole}.`,
        reason: { en: "Places keywords in context.", ar: "يضع الكلمات المفتاحية داخل سياق طبيعي بدل قائمة جامدة." }
      }
    ];
  }

  return [
    {
      id: "achievement-impact",
      before: weakBullet,
      after: `Improved ${project} with ${keyword}, producing measurable impact such as faster delivery, better performance, or reduced manual work.`,
      reason: { en: "Turns a duty into a measurable achievement.", ar: "يحوّل الجملة من مهمة عامة إلى إنجاز قابل للقياس." }
    },
    {
      id: "keyword-context",
      before: `Skills: ${draft.skills.split(",").slice(0, 3).join(", ")}`,
      after: `Applied ${keyword} inside ${project} to solve a practical problem aligned with the ${draft.targetRole} role.`,
      reason: { en: "Places keywords in context instead of leaving them as a flat list.", ar: "يضع الكلمات المفتاحية داخل سياق طبيعي بدل قائمة جامدة." }
    }
  ];
}

export function buildLinkedInVariants(draft: ResumeDraft, locale: "en" | "ar"): LinkedInVariant[] {
  const skills = draft.skills.split(",").map((skill) => skill.trim()).filter(Boolean).slice(0, 3);
  const skillText = skills.join(locale === "ar" ? "، " : ", ");
  const impact = draft.achievements.split(/[.;\n]/)[0]?.trim();

  if (locale === "ar") {
    return [
      {
        id: "positioning",
        title: { en: "Positioning", ar: "تموضع مهني" },
        headline: `${draft.targetRole} | ${skillText} | بناء منتجات قابلة للتوسع`,
        about: `أعمل كـ ${draft.targetRole} بخبرة ${draft.experience}. أركز على بناء حلول عملية قابلة للصيانة، وتحويل المتطلبات إلى أنظمة واضحة قابلة للتوسع.\n\nأبرز أثر: ${impact || draft.achievements}`
      },
      {
        id: "ats-keywords",
        title: { en: "Keyword-led", ar: "مدعوم بالكلمات" },
        headline: `${draft.targetRole} متخصص في ${skillText}`,
        about: `أجمع بين ${skillText} وخبرة عملية في بناء منتجات رقمية مرتبطة باحتياجات العمل. أبحث عن فرص أستطيع فيها تقديم أثر واضح وقابل للقياس.`
      },
      {
        id: "human",
        title: { en: "Human", ar: "بشري وبسيط" },
        headline: `${draft.targetRole} يهتم بالكود النظيف والأنظمة القابلة للنمو`,
        about: `أحب بناء منتجات لا تعمل فقط، بل تبقى واضحة وقابلة للتطوير. خبرتي تركز على ${skillText}، مع اهتمام قوي بجودة التنفيذ وتجربة المستخدم.`
      }
    ];
  }

  return [
    {
      id: "positioning",
      title: { en: "Positioning", ar: "تموضع مهني" },
      headline: `${draft.targetRole} | ${skillText} | Building scalable products`,
      about: `I work as a ${draft.targetRole} with ${draft.experience} of experience. I focus on maintainable systems, clear product execution, and scalable delivery.\n\nSelected impact: ${impact || draft.achievements}`
    },
    {
      id: "ats-keywords",
      title: { en: "Keyword-led", ar: "مدعوم بالكلمات" },
      headline: `${draft.targetRole} specializing in ${skillText}`,
      about: `I combine ${skillText} with hands-on experience building digital products aligned with business needs. I am looking for roles where I can create clear, measurable impact.`
    },
    {
      id: "human",
      title: { en: "Human", ar: "بشري وبسيط" },
      headline: `${draft.targetRole} focused on clean code and scalable systems`,
      about: `I like building products that do not just work, but remain clear, reliable, and easy to evolve. My work focuses on ${skillText}, with a strong interest in product quality and user experience.`
    }
  ];
}

export function buildCoverLetterParagraphs(draft: ResumeDraft, metadata: ApplicationMetadata, locale: "en" | "ar") {
  const company = metadata.targetCompany.trim() || (locale === "ar" ? "الشركة المستهدفة" : "the target company");

  if (locale === "ar") {
    return [
      "عزيزي مدير التوظيف،",
      `أكتب للتعبير عن اهتمامي بدور ${draft.targetRole} لدى ${company}. أمتلك خبرة ${draft.experience} في بناء تطبيقات قابلة للتوسع، مع تركيز على ${draft.skills}.`,
      `من أبرز إنجازاتي: ${draft.achievements}. أرى أن هذه الخبرة يمكن أن تضيف قيمة واضحة للفريق ومتطلبات الدور المستهدف.`,
      `أطيب التحيات،\n${draft.fullName}`
    ];
  }

  return [
    "Dear Hiring Manager,",
    `I am writing to express my interest in the ${draft.targetRole} role at ${company}. I bring ${draft.experience} of experience building scalable applications, with a focus on ${draft.skills}.`,
    `Selected impact includes: ${draft.achievements}. I believe this experience can bring clear value to your team and the needs described in the target role.`,
    `Best regards,\n${draft.fullName}`
  ];
}

export function buildLocalJobMatchAnalysis(draft: ResumeDraft, locale: "en" | "ar"): JobMatchAnalysis {
  const keywordInsights = getKeywordInsights(draft);
  const presentKeywords = keywordInsights.filter((item) => item.present).map((item) => item.keyword);
  const missingKeywords = keywordInsights.filter((item) => !item.present).map((item) => item.keyword);
  const matchScore = getJobMatch(draft);
  const role = draft.targetRole || (locale === "ar" ? "الدور المستهدف" : "the target role");
  const strongestProject = draft.projects.split(/[,—\n]/)[0]?.trim() || (locale === "ar" ? "أقوى مشروع لديك" : "your strongest project");
  const mainKeyword = keywordInsights[0]?.keyword || role;

  if (locale === "ar") {
    return {
      summary: missingKeywords.length
        ? `السيرة مناسبة مبدئيًا لدور ${role}، لكنها تحتاج إدخال ${missingKeywords.slice(0, 3).join("، ")} داخل الخبرة والإنجازات بدل تركها خارج السياق.`
        : `السيرة متوافقة بشكل جيد مع دور ${role}. ركّز الآن على جعل الإنجازات أكثر قياسًا وربطها بنتائج واضحة.`,
      matchScore,
      mustHave: keywordInsights.slice(0, 5).map((item) => ({
        label: item.keyword,
        priority: "must",
        evidence: item.present ? "موجودة داخل محتوى السيرة الحالية." : "غير ظاهرة بوضوح في السيرة الحالية.",
        present: item.present
      })),
      niceToHave: keywordInsights.slice(5, 10).map((item) => ({
        label: item.keyword,
        priority: "nice",
        evidence: item.present ? "موجودة كدعم إضافي." : "يمكن إضافتها عند وجود خبرة حقيقية بها.",
        present: item.present
      })),
      gaps: missingKeywords.slice(0, 5).map((keyword, index) => ({
        label: keyword,
        severity: index < 2 ? "high" : "medium",
        recommendation: `أضف ${keyword} داخل إنجاز أو مشروع حقيقي، وليس فقط داخل قائمة المهارات.`
      })),
      suggestedBullets: [
        `حسّنت ${strongestProject} باستخدام ${mainKeyword} وحققت أثرًا قابلًا للقياس على الأداء أو سرعة التسليم.`,
        `طبّقت ممارسات مرتبطة بدور ${role} لتقليل العمل اليدوي وتحسين جودة التسليم للفريق.`,
        missingKeywords[0]
          ? `أضفت ${missingKeywords[0]} داخل سياق عملي مرتبط بالوصف الوظيفي المستهدف.`
          : `حوّلت متطلبات المنتج إلى حلول إنتاجية قابلة للصيانة والتوسع.`
      ],
      tailoredSummary: `${role} بخبرة ${draft.experience} في بناء حلول قابلة للتوسع، مع تركيز على ${presentKeywords.slice(0, 4).join("، ") || draft.skills}. يمتلك خبرة في تحويل متطلبات العمل إلى مخرجات إنتاجية واضحة، مع تحسينات قابلة للقياس في الأداء والجودة.`,
      source: "local"
    };
  }

  return {
    summary: missingKeywords.length
      ? `The resume is directionally aligned with ${role}, but it should place ${missingKeywords.slice(0, 3).join(", ")} inside real experience bullets instead of leaving those requirements uncovered.`
      : `The resume is well aligned with ${role}. The next improvement is adding sharper measurable outcomes and stronger job-specific language.`,
    matchScore,
    mustHave: keywordInsights.slice(0, 5).map((item) => ({
      label: item.keyword,
      priority: "must",
      evidence: item.present ? "Found in the current resume content." : "Not clearly visible in the current resume content.",
      present: item.present
    })),
    niceToHave: keywordInsights.slice(5, 10).map((item) => ({
      label: item.keyword,
      priority: "nice",
      evidence: item.present ? "Present as supporting evidence." : "Add only if the candidate can defend it honestly.",
      present: item.present
    })),
    gaps: missingKeywords.slice(0, 5).map((keyword, index) => ({
      label: keyword,
      severity: index < 2 ? "high" : "medium",
      recommendation: `Add ${keyword} inside a real project or achievement, not only as a flat skill.`
    })),
    suggestedBullets: [
      `Improved ${strongestProject} using ${mainKeyword}, producing measurable impact on performance, delivery speed, or team workflow.`,
      `Applied ${role}-relevant practices to reduce manual work and improve delivery quality for the product team.`,
      missingKeywords[0]
        ? `Added ${missingKeywords[0]} in a practical context aligned with the target job description.`
        : `Translated product requirements into production-ready systems that remained maintainable and scalable.`
    ],
    tailoredSummary: `${role} with ${draft.experience} of experience building scalable systems across ${presentKeywords.slice(0, 4).join(", ") || draft.skills}. Strong record of turning business requirements into production-ready delivery with measurable improvements in performance, reliability, and quality.`,
    source: "local"
  };
}


export function buildApplicationKitText({
  draft,
  metadata,
  locale,
  atsScore,
  jobMatch,
  missingKeywords
}: {
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  locale: "en" | "ar";
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
}) {
  const labels = locale === "ar"
    ? {
        title: "حزمة التقديم",
        company: "الشركة المستهدفة",
        jobUrl: "رابط الوظيفة",
        status: "حالة التقديم",
        source: "مصدر الوظيفة",
        applied: "تاريخ التقديم",
        interview: "تاريخ المقابلة",
        followUp: "موعد المتابعة",
        recruiter: "مسؤول التوظيف",
        recruiterEmail: "بريد مسؤول التوظيف",
        nextAction: "الإجراء التالي",
        candidate: "المرشح",
        role: "الدور المستهدف",
        contact: "التواصل",
        ats: "درجة ATS",
        match: "تطابق الوظيفة",
        missing: "الكلمات المفقودة",
        summary: "الملخص المهني",
        linkedin: "اقتراح LinkedIn",
        cover: "خطاب التقديم",
        notes: "ملاحظات خاصة"
      }
    : {
        title: "Application Kit",
        company: "Target company",
        jobUrl: "Job URL",
        status: "Application status",
        source: "Job source",
        applied: "Applied date",
        interview: "Interview date",
        followUp: "Follow-up date",
        recruiter: "Recruiter",
        recruiterEmail: "Recruiter email",
        nextAction: "Next action",
        candidate: "Candidate",
        role: "Target role",
        contact: "Contact",
        ats: "ATS score",
        match: "Job match",
        missing: "Missing keywords",
        summary: "Professional summary",
        linkedin: "LinkedIn suggestion",
        cover: "Cover letter",
        notes: "Private notes"
      };

  const linkedin = buildLinkedInVariants(draft, locale)[0];
  const coverLetter = buildCoverLetterParagraphs(draft, metadata, locale).join("\n\n");
  const missing = missingKeywords.length ? missingKeywords.join(", ") : (locale === "ar" ? "لا توجد فجوات أساسية" : "No critical gaps");

  return [
    labels.title,
    "= ".repeat(Math.max(8, labels.title.length)).trim(),
    `${labels.company}: ${metadata.targetCompany || (locale === "ar" ? "غير محددة" : "Not set")}`,
    `${labels.jobUrl}: ${metadata.targetJobUrl || (locale === "ar" ? "غير مضاف" : "Not added")}`,
    `${labels.status}: ${formatApplicationStatus(metadata.applicationStatus, locale)}`,
    `${labels.source}: ${metadata.jobSource || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.applied}: ${metadata.appliedDate || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.interview}: ${metadata.interviewDate || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.followUp}: ${metadata.followUpDate || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.recruiter}: ${metadata.recruiterName || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.recruiterEmail}: ${metadata.recruiterEmail || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.nextAction}: ${metadata.nextAction || (locale === "ar" ? "غير محدد" : "Not set")}`,
    `${labels.candidate}: ${draft.fullName}`,
    `${labels.role}: ${draft.targetRole}`,
    `${labels.contact}: ${draft.email} | ${draft.phone} | ${draft.linkedin}`,
    `${labels.ats}: ${atsScore}/100`,
    `${labels.match}: ${jobMatch}%`,
    `${labels.missing}: ${missing}`,
    "",
    `## ${labels.summary}`,
    buildSummary(draft, locale),
    "",
    `## ${labels.linkedin}`,
    linkedin ? `${linkedin.headline}\n\n${linkedin.about}` : "",
    "",
    `## ${labels.cover}`,
    coverLetter,
    "",
    `## ${labels.notes}`,
    metadata.privateNotes || (locale === "ar" ? "لا توجد ملاحظات." : "No notes.")
  ].join("\n");
}

function formatApplicationStatus(status: ApplicationMetadata["applicationStatus"], locale: "en" | "ar") {
  const labels: Record<ApplicationMetadata["applicationStatus"], { en: string; ar: string }> = {
    draft: { en: "Draft", ar: "مسودة" },
    saved: { en: "Saved", ar: "محفوظة" },
    applied: { en: "Applied", ar: "تم التقديم" },
    interviewing: { en: "Interviewing", ar: "مرحلة المقابلات" },
    offer: { en: "Offer", ar: "عرض عمل" },
    rejected: { en: "Rejected", ar: "مرفوضة" }
  };

  return labels[status]?.[locale] || labels.draft[locale];
}

export function buildSummary(draft: ResumeDraft, locale: "en" | "ar") {
  const focus = draft.careerGoal.trim();

  if (locale === "ar") {
    return `${draft.targetRole} بخبرة ${draft.experience} في بناء منتجات قابلة للتوسع، مع تركيز قوي على ${draft.skills}. ${focus || "يمتلك خبرة عملية في تحويل المتطلبات إلى أنظمة إنتاجية واضحة، وتحسين الأداء، وبناء حلول قابلة للصيانة."}`;
  }

  return `${draft.targetRole} with ${draft.experience} of experience building scalable products across ${draft.skills}. ${focus || "Strong record of turning product requirements into production-ready systems, improving performance, and creating maintainable solutions."}`;
}


export function getInitials(fullName: string) {
  const names = fullName.trim().split(/\s+/).filter(Boolean);
  if (names.length === 0) return "CV";
  return names.slice(0, 2).map((name) => name[0]?.toUpperCase()).join("");
}

function getSearchableResumeText(draft: ResumeDraft) {
  return [draft.targetRole, draft.skills, draft.projects, draft.education, draft.achievements, draft.careerGoal].join(" ").toLowerCase();
}

function uniqueKeywords(keywords: string[]) {
  const seen = new Set<string>();
  return keywords.filter((keyword) => {
    const clean = keyword.trim();
    if (!clean) return false;
    const key = clean.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function findKnownTechKeywords(text: string) {
  const known = [
    "JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Laravel", "PHP", "Python", "Django", "Ruby", "Rails", "Java", "Spring", "C#", ".NET", "Go", "PostgreSQL", "MySQL", "MongoDB", "Redis", "AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Microservices", "REST", "GraphQL", "Tailwind", "Vue", "Angular", "Testing", "Jest", "Playwright", "SEO", "SaaS", "Agile", "Scrum"
  ];

  const lower = text.toLowerCase();
  return known.filter((keyword) => lower.includes(keyword.toLowerCase()));
}

function normalizeKeywordLabel(word: string) {
  if (word.length <= 4 && /^[a-z]+$/i.test(word)) return word.toUpperCase();
  return word;
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `version-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
