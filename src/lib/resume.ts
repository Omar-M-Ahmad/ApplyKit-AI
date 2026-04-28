import { interviewQuestions } from "./content";
import type { ResumeDraft } from "./types";

export const defaultDraft: ResumeDraft = interviewQuestions.reduce((acc, question) => {
  return { ...acc, [question.id]: question.defaultValue };
}, {} as ResumeDraft);

const requiredKeywords = ["React", "Node.js", "AWS", "CI/CD", "Kubernetes", "Microservices"];

export function getCompletedCount(draft: ResumeDraft) {
  return Object.values(draft).filter((value) => value.trim().length > 0).length;
}

export function getMissingKeywords(draft: ResumeDraft) {
  const haystack = `${draft.skills} ${draft.projects} ${draft.jobDescription} ${draft.achievements}`.toLowerCase();
  return requiredKeywords.filter((keyword) => !haystack.includes(keyword.toLowerCase()));
}

export function getAtsScore(draft: ResumeDraft) {
  const completed = getCompletedCount(draft);
  const missing = getMissingKeywords(draft).length;
  const hasNumbers = /\d/.test(draft.achievements);
  const base = 52 + completed * 5 + (hasNumbers ? 8 : 0) - missing * 3;
  return Math.max(48, Math.min(96, base));
}

export function getJobMatch(draft: ResumeDraft) {
  const missing = getMissingKeywords(draft).length;
  const score = 88 - missing * 5 + (draft.jobDescription.length > 80 ? 5 : 0);
  return Math.max(50, Math.min(94, score));
}

export function detectWritingIssues(text: string) {
  const issues: string[] = [];
  if (/\s{2,}/.test(text)) issues.push("Repeated spaces");
  if (/\b(responsible for|worked on|helped with)\b/i.test(text)) issues.push("Generic phrase detected");
  if (text.length > 0 && !/[.!؟]$/.test(text.trim())) issues.push("Missing ending punctuation");
  if (/\bJavascript\b/.test(text)) issues.push("Use JavaScript casing");
  if (/\bnodejs\b/i.test(text)) issues.push("Use Node.js casing");
  return issues;
}

export function buildSummary(draft: ResumeDraft, locale: "en" | "ar") {
  if (locale === "ar") {
    return `مهندس برمجيات أول بخبرة ${draft.experience} في بناء منتجات SaaS قابلة للتوسع، مع تركيز قوي على ${draft.skills}. يمتلك خبرة عملية في تحويل المتطلبات إلى أنظمة إنتاجية واضحة، وتحسين الأداء، وبناء فرق تعمل بمعايير هندسية قوية.`;
  }

  return `${draft.targetRole} with ${draft.experience} of experience building scalable SaaS products across ${draft.skills}. Strong record of turning product requirements into production-ready systems, improving performance, and mentoring teams with clean engineering standards.`;
}
