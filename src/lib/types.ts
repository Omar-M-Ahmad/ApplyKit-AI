export type AppLocale = "en" | "ar";
export type OutputTab = "resume" | "linkedin" | "cover" | "ats" | "kit";
export type WorkflowStage = "interview" | "optimize" | "finalize";
export type ApplicationStatus = "draft" | "saved" | "applied" | "interviewing" | "offer" | "rejected";
export type TemplateCategory = "all" | "ats" | "tech" | "executive" | "creative" | "arabic" | "entry";
export type PlanId = "free" | "pro" | "team";
export type ResumeTemplateId = "executive-clean" | "modern-tech" | "arabic-professional" | "compact-ats" | "fresh-graduate" | "creative-profile" | "product-manager" | "developer-focus";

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

export interface ApplicationMetadata {
  targetCompany: string;
  targetJobUrl: string;
  privateNotes: string;
  selectedTemplateId: ResumeTemplateId;
  applicationStatus: ApplicationStatus;
  followUpDate: string;
  appliedDate: string;
  interviewDate: string;
  recruiterName: string;
  recruiterEmail: string;
  jobSource: string;
  nextAction: string;
}

export interface ResumeVersion {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
}

export interface LinkedInVariant {
  id: string;
  title: LocalizedText;
  headline: string;
  about: string;
}

export interface BeforeAfterSuggestion {
  id: string;
  before: string;
  after: string;
  reason: LocalizedText;
}

export type JobRequirementPriority = "must" | "nice";
export type JobGapSeverity = "low" | "medium" | "high";

export interface JobRequirement {
  label: string;
  priority: JobRequirementPriority;
  evidence: string;
  present: boolean;
}

export interface JobGap {
  label: string;
  severity: JobGapSeverity;
  recommendation: string;
}

export interface JobMatchAnalysis {
  summary: string;
  matchScore: number;
  mustHave: JobRequirement[];
  niceToHave: JobRequirement[];
  gaps: JobGap[];
  suggestedBullets: string[];
  tailoredSummary: string;
  source: "gemini" | "local";
}

export interface TemplateItem {
  id: ResumeTemplateId;
  name: LocalizedText;
  description: LocalizedText;
  category: TemplateCategory;
  tags: string[];
  bestFor: LocalizedText;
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

export interface RecruiterReadiness {
  evidenceScore: number;
  formattingScore: number;
  recruiterScanScore: number;
  keywordContextScore: number;
  risks: string[];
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
