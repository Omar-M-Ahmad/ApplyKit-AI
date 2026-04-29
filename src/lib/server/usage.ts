import { randomUUID } from "node:crypto";
import { getPlanDefinition, normalizePlanId } from "@/lib/plans";
import type { PlanId } from "@/lib/types";
import { getSql } from "./db";
import { ensureDatabaseSchema } from "./schema";

export type UsageEventType = "ai_job_analysis" | "pdf_export";

export interface AccountUsageSnapshot {
  aiJobAnalysesThisMonth: number;
  pdfExportsThisMonth: number;
}

const usageColumnByEvent: Record<UsageEventType, keyof AccountUsageSnapshot> = {
  ai_job_analysis: "aiJobAnalysesThisMonth",
  pdf_export: "pdfExportsThisMonth"
};

const planLimitByEvent: Record<UsageEventType, keyof ReturnType<typeof getPlanDefinition>> = {
  ai_job_analysis: "maxAiJobAnalysesPerMonth",
  pdf_export: "maxPdfExportsPerMonth"
};

/**
 * Returns usage counted from the start of the current calendar month.
 */
export async function getMonthlyUsage(userId: string): Promise<AccountUsageSnapshot> {
  await ensureDatabaseSchema();

  const sql = getSql();
  const rows = (await sql`
    select event_type, count(*)::int as count
    from plan_usage_events
    where user_id = ${userId}
      and created_at >= date_trunc('month', now())
    group by event_type
  `) as Array<{ event_type: UsageEventType; count: number }>;

  const usage: AccountUsageSnapshot = {
    aiJobAnalysesThisMonth: 0,
    pdfExportsThisMonth: 0
  };

  for (const row of rows) {
    const key = usageColumnByEvent[row.event_type];
    if (key) usage[key] = Number(row.count) || 0;
  }

  return usage;
}

export async function enforceMonthlyLimit({ userId, planId, eventType }: { userId: string; planId: PlanId; eventType: UsageEventType }) {
  const plan = getPlanDefinition(normalizePlanId(planId));
  const limit = plan[planLimitByEvent[eventType]] as number | null;

  if (limit === null) return { allowed: true, remaining: null as number | null };

  const usage = await getMonthlyUsage(userId);
  const used = usage[usageColumnByEvent[eventType]];

  if (used >= limit) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: Math.max(0, limit - used - 1) };
}

export async function recordUsageEvent(userId: string, eventType: UsageEventType) {
  await ensureDatabaseSchema();

  const sql = getSql();
  await sql`
    insert into plan_usage_events (id, user_id, event_type)
    values (${randomUUID()}, ${userId}, ${eventType})
  `;
}
