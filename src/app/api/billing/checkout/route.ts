/**
 * RevenueCat hosted checkout redirect.
 *
 * RevenueCat Web Billing can be integrated through hosted Web Purchase Links or the Web SDK.
 * This route keeps the checkout entry server-protected and passes the signed-in user id as
 * the RevenueCat App User ID so webhooks can sync the local plan safely.
 */
import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { buildRevenueCatHostedUrl, getRevenueCatPurchaseUrl } from "@/lib/server/revenuecat";
import { getCurrentUser } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";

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

    const purchaseUrl = getRevenueCatPurchaseUrl(requestedPlan);

    if (!purchaseUrl) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=billing_not_configured`, appUrl));
    }

    return NextResponse.redirect(
      buildRevenueCatHostedUrl({
        baseUrl: purchaseUrl,
        appUserId: user.id,
        email: user.email,
        locale,
        plan: requestedPlan
      })
    );
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
