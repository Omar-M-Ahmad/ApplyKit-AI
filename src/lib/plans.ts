import type { LocalizedText, PlanId, ResumeVersion } from "./types";

export interface PlanDefinition {
  id: PlanId;
  name: LocalizedText;
  badge: LocalizedText;
  maxResumeVersions: number | null;
  maxAiJobAnalysesPerMonth: number | null;
  maxPdfExportsPerMonth: number | null;
}

export interface PlanUsageSnapshot {
  resumeVersions: number;
  aiJobAnalysesThisMonth: number;
  pdfExportsThisMonth: number;
}

export const DEFAULT_PLAN_ID: PlanId = "free";
export const launchFreeMode = process.env.NEXT_PUBLIC_LAUNCH_FREE_MODE === "true";

export const planDefinitions: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: { en: "Free", ar: "مجاني" },
    badge: { en: "Free plan", ar: "الخطة المجانية" },
    maxResumeVersions: launchFreeMode ? null : 1,
    maxAiJobAnalysesPerMonth: launchFreeMode ? null : 3,
    maxPdfExportsPerMonth: launchFreeMode ? null : 3
  },
  pro: {
    id: "pro",
    name: { en: "Pro", ar: "Pro" },
    badge: { en: "Pro plan", ar: "خطة Pro" },
    maxResumeVersions: null,
    maxAiJobAnalysesPerMonth: null,
    maxPdfExportsPerMonth: null
  },
  team: {
    id: "team",
    name: { en: "Career Team", ar: "فريق مهني" },
    badge: { en: "Team plan", ar: "خطة الفريق" },
    maxResumeVersions: null,
    maxAiJobAnalysesPerMonth: null,
    maxPdfExportsPerMonth: null
  }
};

export function normalizePlanId(value?: string | null): PlanId {
  return value === "pro" || value === "team" ? value : DEFAULT_PLAN_ID;
}

export function getPlanDefinition(planId?: string | null) {
  return planDefinitions[normalizePlanId(planId)];
}

export function getPlanUsage(versions: ResumeVersion[], serverUsage?: Partial<Omit<PlanUsageSnapshot, "resumeVersions">>): PlanUsageSnapshot {
  return {
    resumeVersions: versions.length,
    aiJobAnalysesThisMonth: serverUsage?.aiJobAnalysesThisMonth ?? 0,
    pdfExportsThisMonth: serverUsage?.pdfExportsThisMonth ?? 0
  };
}

export function canCreateResumeVersion(planId: PlanId, versions: ResumeVersion[]) {
  const plan = getPlanDefinition(planId);
  return plan.maxResumeVersions === null || versions.length < plan.maxResumeVersions;
}

export function isLimitReached(used: number, limit: number | null) {
  return limit !== null && used >= limit;
}

export function formatPlanLimit(value: number | null) {
  return value === null ? "∞" : value.toString();
}
