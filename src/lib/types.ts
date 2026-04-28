export type AppLocale = "en" | "ar";
export type OutputTab = "resume" | "linkedin" | "cover" | "ats";
export type TemplateCategory = "all" | "ats" | "tech" | "executive" | "creative" | "arabic" | "entry";

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface InterviewQuestion {
  id: keyof ResumeDraft;
  icon: string;
  title: LocalizedText;
  helper: LocalizedText;
  placeholder: LocalizedText;
  defaultValue: string;
  multiline?: boolean;
}

export interface ResumeDraft {
  fullName: string;
  targetRole: string;
  experience: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  skills: string;
  projects: string;
  education: string;
  language: string;
  jobDescription: string;
  achievements: string;
  careerGoal: string;
}

export interface TemplateItem {
  id: string;
  name: LocalizedText;
  category: TemplateCategory;
  tags: string[];
  rtlReady?: boolean;
}

export interface KeywordInsight {
  keyword: string;
  present: boolean;
  source: "jobDescription" | "recommended";
}

export interface ResumeScoreBreakdown {
  score: number;
  structure: number;
  keywordCoverage: number;
  measurableImpact: number;
  contact: number;
}

export interface WritingIssue {
  label: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  source?: "gemini" | "local";
}

export interface AiChatResponse {
  reply: string;
  suggestedValue?: string;
  nextSectionId?: keyof ResumeDraft;
  source: "gemini" | "local";
}

export function pick(locale: AppLocale, value: LocalizedText) {
  return value[locale];
}

export function getTextDirection(locale: AppLocale) {
  return locale === "ar" ? "rtl" : "ltr";
}

export function isArabicLocale(locale: AppLocale) {
  return locale === "ar";
}
