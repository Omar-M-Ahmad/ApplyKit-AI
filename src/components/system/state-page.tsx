"use client";

import { AlertTriangle, ArrowRight, Home, Loader2, RefreshCcw, SearchX } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type SystemStateKind = "error" | "not-found";

type SystemStatePageProps = {
  kind: SystemStateKind;
  reset?: () => void;
};

const copy = {
  en: {
    errorBadge: "Something went wrong",
    errorTitle: "The workspace hit an unexpected issue.",
    errorBody: "This page failed while preparing the experience. Try again, or return home and continue from a stable route.",
    notFoundBadge: "404",
    notFoundTitle: "This page does not exist.",
    notFoundBody: "The link may be outdated, moved, or unavailable for your current workspace.",
    retry: "Try again",
    home: "Back home",
    supportHint: "ApplyKit AI keeps public pages lightweight and protected pages isolated for a faster, cleaner experience."
  },
  ar: {
    errorBadge: "حدث خطأ",
    errorTitle: "واجهت مساحة العمل مشكلة غير متوقعة.",
    errorBody: "تعذر تجهيز هذه الصفحة. جرّب مرة أخرى، أو ارجع للرئيسية وأكمل من مسار ثابت.",
    notFoundBadge: "404",
    notFoundTitle: "هذه الصفحة غير موجودة.",
    notFoundBody: "قد يكون الرابط قديمًا، تم نقله، أو غير متاح ضمن مساحة العمل الحالية.",
    retry: "إعادة المحاولة",
    home: "العودة للرئيسية",
    supportHint: "ApplyKit AI يفصل الصفحات العامة عن صفحات الحساب ليحافظ على سرعة الموقع ووضوح التجربة."
  }
};

/**
 * SystemStatePage
 *
 * Purpose:
 * - Provides branded error and 404 states that match the ApplyKit visual system.
 * - Keeps recovery actions clear without leaking technical implementation details.
 */
export function SystemStatePage({ kind, reset }: SystemStatePageProps) {
  const pathname = usePathname();
  const locale = pathname?.startsWith("/ar") ? "ar" : "en";
  const isError = kind === "error";
  const content = copy[locale];
  const Icon = isError ? AlertTriangle : SearchX;
  const homeHref = `/${locale}`;

  return (
    <main className="page-container flex min-h-[calc(100vh-73px)] items-center justify-center py-12">
      <section className="relative isolate w-full max-w-4xl overflow-hidden rounded-[2rem] border border-border bg-card p-6 text-center shadow-[0_30px_90px_rgba(7,26,51,0.10)] sm:p-10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,color-mix(in_oklab,var(--primary)_16%,transparent),transparent_38%)]" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Icon className="h-8 w-8" />
        </div>

        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.28em] text-primary">
          {isError ? content.errorBadge : content.notFoundBadge}
        </p>
        <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">
          {isError ? content.errorTitle : content.notFoundTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          {isError ? content.errorBody : content.notFoundBody}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {isError && reset ? (
            <button
              type="button"
              onClick={reset}
              className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:bg-primary/90"
            >
              <RefreshCcw className="h-4 w-4" />
              {content.retry}
            </button>
          ) : null}
          <Link
            href={homeHref}
            className={cn(
              "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition",
              isError ? "bg-secondary text-secondary-foreground hover:bg-accent" : "bg-primary text-primary-foreground shadow-lg shadow-primary/15 hover:bg-primary/90"
            )}
          >
            <Home className="h-4 w-4" />
            {content.home}
            <ArrowRight className={cn("h-4 w-4", locale === "ar" && "rotate-180")} />
          </Link>
        </div>

        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-background/70 p-4 text-xs leading-6 text-muted-foreground">
          {content.supportHint}
        </div>
      </section>
    </main>
  );
}

/**
 * LoadingSection
 *
 * Purpose:
 * - Shows a branded skeleton while route segments prepare data or UI.
 * - Uses layout-like blocks instead of a generic spinner for better perceived performance.
 */
export function LoadingSection() {
  const pathname = usePathname();
  const locale = pathname?.startsWith("/ar") ? "ar" : "en";
  const loadingLabel = locale === "ar" ? "جاري تجهيز الصفحة" : "Preparing page";
  const hint = locale === "ar" ? "نحمّل العناصر المهمة فقط حتى تبقى التجربة سريعة وواضحة." : "Loading only the important sections so the experience stays fast and focused.";

  return (
    <main className="page-container py-10">
      <section className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Loader2 className="h-5 w-5 animate-spin" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-foreground">{loadingLabel}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{hint}</p>
            </div>
          </div>
          <SkeletonBlock className="mt-8 h-8 w-3/4" />
          <SkeletonBlock className="mt-4 h-4 w-full" />
          <SkeletonBlock className="mt-3 h-4 w-5/6" />
          <div className="mt-8 grid gap-3">
            <SkeletonBlock className="h-14" />
            <SkeletonBlock className="h-14" />
            <SkeletonBlock className="h-14" />
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
            <SkeletonBlock className="h-7 w-44" />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <SkeletonBlock className="h-28" />
              <SkeletonBlock className="h-28" />
              <SkeletonBlock className="h-28" />
            </div>
          </div>
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
            <SkeletonBlock className="h-6 w-52" />
            <SkeletonBlock className="mt-6 h-44" />
          </div>
        </div>
      </section>
    </main>
  );
}

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-muted", className)} />;
}
