import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { planLimitError, rateLimitError, serverError } from "@/lib/server/http";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import { normalizePlanId } from "@/lib/plans";
import { enforceMonthlyLimit, recordUsageEvent } from "@/lib/server/usage";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const limiterKey = user ? `pdf:${user.id}` : `pdf:${getClientIp(request)}`;
    const limiter = rateLimit({ key: limiterKey, limit: user ? 60 : 8, windowMs: 60 * 60 * 1000 });

    if (!limiter.allowed) return rateLimitError(limiter.resetAt);

    if (!user) {
      return NextResponse.json({ allowed: true, tracked: false });
    }

    const limit = await enforceMonthlyLimit({ userId: user.id, planId: normalizePlanId(user.plan), eventType: "pdf_export" });
    if (!limit.allowed) return planLimitError("PDF export limit reached for your current plan.");

    await recordUsageEvent(user.id, "pdf_export");
    return NextResponse.json({ allowed: true, tracked: true, remaining: limit.remaining });
  } catch (error) {
    return serverError(error);
  }
}
