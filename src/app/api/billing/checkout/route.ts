import { NextResponse } from "next/server";
import { routing, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";

const stripeCheckoutUrl = "https://api.stripe.com/v1/checkout/sessions";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const locale = normalizeLocale(url.searchParams.get("locale"));
    const requestedPlan = url.searchParams.get("plan") === "team" ? "team" : "pro";
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.redirect(new URL(`/${locale}/auth`, url.origin));
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    const priceId = requestedPlan === "team" ? process.env.STRIPE_PRICE_TEAM_ID : process.env.STRIPE_PRICE_PRO_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || url.origin;

    if (!secretKey || !priceId) {
      return NextResponse.redirect(new URL(`/${locale}/billing?status=billing_not_configured`, appUrl));
    }

    const form = new URLSearchParams({
      mode: "subscription",
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      customer_email: user.email,
      client_reference_id: user.id,
      success_url: `${appUrl}/${locale}/billing?status=success`,
      cancel_url: `${appUrl}/${locale}/pricing?status=cancelled`,
      "metadata[userId]": user.id,
      "metadata[plan]": requestedPlan
    });

    const response = await fetch(stripeCheckoutUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    });

    const data = await response.json().catch(() => ({})) as {
      url?: string;
      error?: { message?: string; type?: string; code?: string };
    };

    if (!response.ok || !data.url) {
      console.error("Stripe checkout failed", {
        status: response.status,
        error: data.error,
        plan: requestedPlan,
        priceId
      });

      return NextResponse.redirect(
        new URL(`/${locale}/billing?status=checkout_failed`, appUrl)
      );
    }

    return NextResponse.redirect(data.url);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(value: string | null): Locale {
  return routing.locales.includes(value as Locale) ? value as Locale : routing.defaultLocale;
}
