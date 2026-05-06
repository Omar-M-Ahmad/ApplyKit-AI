import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";

/**
 * RevenueCat customer portal redirect.
 *
 * RevenueCat portal URLs are configured externally; this route keeps account
 * checks inside ApplyKit and sends the signed-in user's app_user_id along.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const locale = normalizeLocale(url.searchParams.get("locale"));
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(new URL(`/${locale}/auth?next=/${locale}/billing`, appUrl));
    }

    const portalUrl = process.env.REVENUECAT_CUSTOMER_PORTAL_URL || process.env.REVENUECAT_DASHBOARD_URL || "https://app.revenuecat.com/";
    const portal = new URL(portalUrl);
    portal.searchParams.set("app_user_id", user.id);
    portal.searchParams.set("return_url", `${appUrl}/${locale}/billing`);

    return NextResponse.redirect(portal);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
