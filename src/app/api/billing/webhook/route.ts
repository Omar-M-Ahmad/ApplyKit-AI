/**
 * Stripe webhook endpoint.
 *
 * The implementation avoids a hard dependency on the Stripe SDK and verifies
 * the webhook signature using the signing secret from STRIPE_WEBHOOK_SECRET.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { normalizePlanId } from "@/lib/plans";
import { getSql } from "@/lib/server/db";
import { serverError, validationError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface StripeEvent {
  type?: string;
  data?: {
    object?: Record<string, unknown>;
  };
}

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) return validationError("Stripe webhook secret is not configured.", 503, "billing_not_configured");

    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature") || "";

    if (!verifyStripeSignature({ rawBody, signature, secret: webhookSecret })) {
      return validationError("Invalid Stripe webhook signature.", 400, "invalid_signature");
    }

    const event = JSON.parse(rawBody) as StripeEvent;
    await handleStripeEvent(event);

    return NextResponse.json({ received: true });
  } catch (error) {
    return serverError(error);
  }
}

async function handleStripeEvent(event: StripeEvent) {
  const object = event.data?.object || {};

  if (event.type === "checkout.session.completed") {
    await handleCheckoutCompleted(object);
  }

  if (event.type === "customer.subscription.deleted") {
    await handleSubscriptionDeleted(object);
  }

  if (event.type === "customer.subscription.updated") {
    await handleSubscriptionUpdated(object);
  }
}

async function handleCheckoutCompleted(session: Record<string, unknown>) {
  const metadata = toRecord(session.metadata);
  const userId = toText(metadata.userId);
  const plan = normalizePlanId(toText(metadata.plan));
  const customerId = toText(session.customer);
  const subscriptionId = toText(session.subscription);

  if (!userId) return;

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    update auth_users
    set plan = ${plan},
        stripe_customer_id = coalesce(${customerId || null}, stripe_customer_id),
        stripe_subscription_id = coalesce(${subscriptionId || null}, stripe_subscription_id),
        updated_at = now()
    where id = ${userId}
  `;
}

async function handleSubscriptionDeleted(subscription: Record<string, unknown>) {
  const subscriptionId = toText(subscription.id);
  if (!subscriptionId) return;

  await ensureDatabaseSchema();
  const sql = getSql();
  await sql`
    update auth_users
    set plan = 'free',
        stripe_subscription_id = null,
        updated_at = now()
    where stripe_subscription_id = ${subscriptionId}
  `;
}

async function handleSubscriptionUpdated(subscription: Record<string, unknown>) {
  const subscriptionId = toText(subscription.id);
  const status = toText(subscription.status);
  const metadata = toRecord(subscription.metadata);
  const planFromMetadata = toText(metadata.plan);

  if (!subscriptionId) return;

  await ensureDatabaseSchema();
  const sql = getSql();

  if (status === "canceled" || status === "unpaid" || status === "incomplete_expired") {
    await sql`
      update auth_users
      set plan = 'free', updated_at = now()
      where stripe_subscription_id = ${subscriptionId}
    `;
    return;
  }

  if (planFromMetadata) {
    await sql`
      update auth_users
      set plan = ${normalizePlanId(planFromMetadata)}, updated_at = now()
      where stripe_subscription_id = ${subscriptionId}
    `;
  }
}

function verifyStripeSignature({ rawBody, signature, secret }: { rawBody: string; signature: string; secret: string }) {
  const timestamp = signature.split(",").find((item) => item.startsWith("t="))?.slice(2);
  const expected = signature.split(",").find((item) => item.startsWith("v1="))?.slice(3);

  if (!timestamp || !expected) return false;

  const payload = `${timestamp}.${rawBody}`;
  const digest = createHmac("sha256", secret).update(payload).digest("hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  const digestBuffer = Buffer.from(digest, "hex");

  return expectedBuffer.length === digestBuffer.length && timingSafeEqual(expectedBuffer, digestBuffer);
}

function toRecord(value: unknown) {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function toText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
