/**
 * RevenueCat billing management redirect.
 *
 * RevenueCat Web Billing provides a no-code customer portal through its billing emails.
 * For the app shell, this endpoint redirects to the configured portal/dashboard URL and
 * appends the local user id for easier lookup in RevenueCat.
 */
import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { getRevenueCatBillingConfig } from "@/lib/server/revenuecat";
import { serverError } from "@/lib/server/http";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const locale = normalizeLocale(url.searchParams.get("locale"));
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(new URL(`/${locale}/auth?next=/${locale}/billing`, appUrl));
    }

    const config = getRevenueCatBillingConfig();
    const portalUrl = new URL(config.customerPortalUrl || config.dashboardUrl);
    portalUrl.searchParams.set("app_user_id", user.id);
    portalUrl.searchParams.set("email", user.email);

    return NextResponse.redirect(portalUrl);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
