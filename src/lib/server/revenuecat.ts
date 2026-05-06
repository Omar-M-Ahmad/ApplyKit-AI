import type { PlanId } from "@/lib/types";

export interface RevenueCatBillingConfig {
  dashboardUrl: string;
  publicApiKey: boolean;
  secretApiKey: boolean;
  proPurchaseLink: string;
  teamPurchaseLink: string;
  customerPortalUrl: string;
  webhookSecret: boolean;
  entitlementId: string;
}

export function getRevenueCatBillingConfig(): RevenueCatBillingConfig {
  return {
    dashboardUrl: process.env.REVENUECAT_DASHBOARD_URL || "https://app.revenuecat.com/",
    publicApiKey: Boolean(process.env.NEXT_PUBLIC_REVENUECAT_WEB_API_KEY),
    secretApiKey: Boolean(process.env.REVENUECAT_SECRET_API_KEY),
    proPurchaseLink: process.env.REVENUECAT_PRO_PURCHASE_URL || "",
    teamPurchaseLink: process.env.REVENUECAT_TEAM_PURCHASE_URL || "",
    customerPortalUrl: process.env.REVENUECAT_CUSTOMER_PORTAL_URL || process.env.REVENUECAT_DASHBOARD_URL || "https://app.revenuecat.com/",
    webhookSecret: Boolean(process.env.REVENUECAT_WEBHOOK_AUTHORIZATION),
    entitlementId: process.env.REVENUECAT_PRO_ENTITLEMENT_ID || "pro"
  };
}

export function getRevenueCatPurchaseUrl(plan: Exclude<PlanId, "free">) {
  const config = getRevenueCatBillingConfig();
  return plan === "team" ? config.teamPurchaseLink : config.proPurchaseLink;
}

export function buildRevenueCatHostedUrl({
  baseUrl,
  appUserId,
  email,
  locale,
  plan
}: {
  baseUrl: string;
  appUserId: string;
  email: string;
  locale: string;
  plan: string;
}) {
  const url = new URL(baseUrl);
  url.searchParams.set("app_user_id", appUserId);
  url.searchParams.set("email", email);
  url.searchParams.set("locale", locale);
  url.searchParams.set("plan", plan);
  return url.toString();
}
