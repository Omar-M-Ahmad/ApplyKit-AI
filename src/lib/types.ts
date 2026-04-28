import type { Locale } from "@/i18n/routing";

export type OutputTab = "resume" | "linkedin" | "cover" | "ats";
export type TemplateCategory = "all" | "ats" | "tech" | "executive" | "creative" | "arabic" | "entry";

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface InterviewQuestion {
  id: string;
  icon: string;
  title: LocalizedText;
  helper: LocalizedText;
  placeholder: LocalizedText;
  defaultValue: string;
  multiline?: boolean;
}

export interface ResumeDraft {
  targetRole: string;
  experience: string;
  skills: string;
  projects: string;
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

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  source?: "gemini" | "local";
}

export function pick(locale: Locale, value: LocalizedText) {
  return value[locale];
}
