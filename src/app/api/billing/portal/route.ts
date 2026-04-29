import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { serverError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

const stripePortalUrl = "https://api.stripe.com/v1/billing_portal/sessions";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const locale = normalizeLocale(url.searchParams.get("locale"));
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(new URL(`/${locale}/auth`, appUrl));
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=billing_not_configured`, appUrl));
    }

    await ensureDatabaseSchema();
    const sql = getSql();
    const rows = (await sql`select stripe_customer_id from auth_users where id = ${user.id} limit 1`) as Array<{ stripe_customer_id: string | null }>;
    const customerId = rows[0]?.stripe_customer_id;

    if (!customerId) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=no_customer`, appUrl));
    }

    const form = new URLSearchParams({
      customer: customerId,
      return_url: `${appUrl}/${locale}/billing`
    });

    const response = await fetch(stripePortalUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    });

    const data = await response.json().catch(() => ({})) as { url?: string };

    if (!response.ok || !data.url) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=portal_failed`, appUrl));
    }

    return NextResponse.redirect(data.url);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
