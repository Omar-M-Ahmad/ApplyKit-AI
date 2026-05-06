/**
 * RevenueCat webhook endpoint.
 *
 * RevenueCat sends subscription lifecycle events here. The endpoint uses a
 * shared Authorization header secret and maps active entitlement/product events
 * back to the authenticated ApplyKit user id used as RevenueCat app_user_id.
 */
import { NextResponse } from "next/server";
import { normalizePlanId } from "@/lib/plans";
import { getSql } from "@/lib/server/db";
import { serverError, validationError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

export async function POST(request: Request) {
  try {
    const expectedAuth = process.env.REVENUECAT_WEBHOOK_AUTHORIZATION;
    if (expectedAuth) {
      const receivedAuth = request.headers.get("authorization") || "";
      if (receivedAuth !== expectedAuth) return validationError("Invalid RevenueCat webhook authorization.", 401, "invalid_signature");
    }

    const payload = await request.json().catch(() => null) as Record<string, unknown> | null;
    if (!payload) return validationError("Invalid RevenueCat webhook payload.");

    await handleRevenueCatEvent(payload);
    return NextResponse.json({ received: true });
  } catch (error) {
    return serverError(error);
  }
}

async function handleRevenueCatEvent(payload: Record<string, unknown>) {
  const event = toRecord(payload.event) || payload;
  const appUserId = toText(event.app_user_id) || toText(event.original_app_user_id) || toText(event.aliases && Array.isArray(event.aliases) ? event.aliases[0] : "");
  if (!appUserId) return;

  const entitlementId = toText(event.entitlement_id) || toText(event.entitlement_ids && Array.isArray(event.entitlement_ids) ? event.entitlement_ids[0] : "");
  const productId = toText(event.product_id);
  const eventType = toText(event.type).toUpperCase();
  const plan = inferPlan({ entitlementId, productId });
  const active = !["EXPIRATION", "CANCELLATION", "BILLING_ISSUE"].includes(eventType);

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    update auth_users
    set plan = ${active ? plan : "free"},
        revenuecat_app_user_id = ${appUserId},
        revenuecat_entitlement_id = ${entitlementId || null},
        revenuecat_product_id = ${productId || null},
        updated_at = now()
    where id = ${appUserId} or revenuecat_app_user_id = ${appUserId}
  `;
}

function inferPlan({ entitlementId, productId }: { entitlementId: string; productId: string }) {
  const value = `${entitlementId} ${productId}`.toLowerCase();
  if (value.includes("team")) return normalizePlanId("team");
  if (value.includes("free")) return normalizePlanId("free");
  return normalizePlanId("pro");
}

function toRecord(value: unknown) {
  return value && typeof value === "object" ? value as Record<string, unknown> : null;
}

function toText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
