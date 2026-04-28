import { interviewQuestions } from "./content";
import type { KeywordInsight, ResumeDraft, ResumeScoreBreakdown, WritingIssue } from "./types";

export const defaultDraft: ResumeDraft = interviewQuestions.reduce((acc, question) => {
  return { ...acc, [question.id]: question.defaultValue };
}, {} as ResumeDraft);

const defaultRoleKeywords = ["React", "Node.js", "AWS", "CI/CD", "Kubernetes", "Microservices"];
const genericPhrases = ["responsible for", "worked on", "helped with", "participated in", "tasked with"];
const weakActionWords = ["worked", "helped", "assisted", "handled", "made", "did"];
const stopWords = new Set([
  "and", "the", "with", "for", "that", "this", "from", "will", "are", "you", "your", "our", "their", "they", "have", "has", "into", "using", "based", "role", "work", "team", "teams", "experience", "looking", "candidate", "ability", "strong", "good", "years", "senior", "junior",
  "على", "في", "من", "إلى", "عن", "مع", "هذا", "هذه", "ذلك", "التي", "الذي", "خبرة", "فريق", "عمل", "وظيفة", "مطلوب", "مهارات", "سنوات"
]);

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

export function buildSummary(draft: ResumeDraft, locale: "en" | "ar") {
  const summaries = {
    en: `${draft.targetRole} with ${draft.experience} of experience building scalable products across ${draft.skills}. Strong record of turning product requirements into production-ready systems, improving performance, and creating maintainable solutions.`,
    ar: `${draft.targetRole} بخبرة ${draft.experience} في بناء منتجات قابلة للتوسع، مع تركيز قوي على ${draft.skills}. يمتلك خبرة عملية في تحويل المتطلبات إلى أنظمة إنتاجية واضحة، وتحسين الأداء، وبناء حلول قابلة للصيانة.`
  };

  return summaries[locale];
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
