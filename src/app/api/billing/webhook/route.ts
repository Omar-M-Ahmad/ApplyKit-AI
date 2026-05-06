/**
 * RevenueCat webhook endpoint.
 *
 * Configure the same value from REVENUECAT_WEBHOOK_AUTHORIZATION as the Authorization
 * header in RevenueCat Dashboard → Integrations → Webhooks. The handler is idempotent
 * for plan updates and maps the RevenueCat App User ID to auth_users.id.
 */
import { NextResponse } from "next/server";
import { normalizePlanId } from "@/lib/plans";
import { getSql } from "@/lib/server/db";
import { serverError, validationError } from "@/lib/server/http";
import { getRevenueCatBillingConfig } from "@/lib/server/revenuecat";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface RevenueCatWebhookPayload {
  event?: {
    id?: string;
    type?: string;
    app_user_id?: string;
    original_app_user_id?: string;
    product_id?: string;
    entitlement_ids?: string[];
    expiration_at_ms?: number | null;
  };
}

const revenueEventsThatUnlockAccess = new Set([
  "INITIAL_PURCHASE",
  "NON_RENEWING_PURCHASE",
  "RENEWAL",
  "PRODUCT_CHANGE",
  "UNCANCELLATION"
]);

const revenueEventsThatRemoveAccess = new Set([
  "EXPIRATION"
]);

export async function POST(request: Request) {
  try {
    const expectedAuthorization = process.env.REVENUECAT_WEBHOOK_AUTHORIZATION;
    if (!expectedAuthorization) {
      return validationError("RevenueCat webhook authorization is not configured.", 503, "billing_not_configured");
    }

    const authorization = request.headers.get("authorization") || "";
    if (authorization !== expectedAuthorization) {
      return validationError("Invalid RevenueCat webhook authorization header.", 401, "invalid_authorization");
    }

    const payload = await request.json() as RevenueCatWebhookPayload;
    await handleRevenueCatEvent(payload);

    return NextResponse.json({ received: true });
  } catch (error) {
    return serverError(error);
  }
}

async function handleRevenueCatEvent(payload: RevenueCatWebhookPayload) {
  const event = payload.event;
  const appUserId = event?.app_user_id || event?.original_app_user_id;
  const eventType = event?.type || "";

  if (!appUserId || !eventType) return;

  const config = getRevenueCatBillingConfig();
  const plan = resolvePlanFromRevenueCatEvent(event, config.entitlementId);

  await ensureDatabaseSchema();
  const sql = getSql();

  if (revenueEventsThatUnlockAccess.has(eventType)) {
    await sql`
      update auth_users
      set plan = ${plan},
          revenuecat_app_user_id = ${appUserId},
          revenuecat_entitlement_id = ${config.entitlementId},
          revenuecat_product_id = ${event.product_id || null},
          updated_at = now()
      where id = ${appUserId}
    `;
    return;
  }

  if (revenueEventsThatRemoveAccess.has(eventType)) {
    await sql`
      update auth_users
      set plan = 'free',
          revenuecat_product_id = ${event.product_id || null},
          updated_at = now()
      where id = ${appUserId}
    `;
  }
}

function resolvePlanFromRevenueCatEvent(event: NonNullable<RevenueCatWebhookPayload["event"]>, entitlementId: string) {
  const entitlementIds = event.entitlement_ids || [];
  const productId = event.product_id || "";

  if (entitlementIds.includes("team") || productId.includes("team")) {
    return normalizePlanId("team");
  }

  if (entitlementIds.includes(entitlementId) || entitlementIds.includes("pro") || productId.includes("pro")) {
    return normalizePlanId("pro");
  }

  return normalizePlanId("pro");
}
