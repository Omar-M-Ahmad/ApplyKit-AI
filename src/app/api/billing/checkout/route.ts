import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";

/**
 * RevenueCat checkout redirect.
 *
 * Uses RevenueCat Web Purchase Links so ApplyKit can sell web subscriptions
 * without keeping Stripe Checkout logic in the app code. The authenticated user
 * id is appended as app_user_id to keep purchases tied to the account.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const locale = normalizeLocale(url.searchParams.get("locale"));
    const requestedPlan = url.searchParams.get("plan") === "team" ? "team" : "pro";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(new URL(`/${locale}/auth?next=/${locale}/billing`, appUrl));
    }

    const purchaseUrl = requestedPlan === "team" ? process.env.REVENUECAT_TEAM_PURCHASE_URL : process.env.REVENUECAT_PRO_PURCHASE_URL;

    if (!purchaseUrl) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=billing_not_configured`, appUrl));
    }

    const purchase = new URL(purchaseUrl);
    purchase.searchParams.set("app_user_id", user.id);
    purchase.searchParams.set("customer_email", user.email);
    purchase.searchParams.set("rc_app_user_id", user.id);
    purchase.searchParams.set("return_url", `${appUrl}/${locale}/billing?status=success`);

    return NextResponse.redirect(purchase);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
