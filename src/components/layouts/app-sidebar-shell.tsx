"use client";

import { CreditCard, LayoutDashboard, Menu, Sparkles, X, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";

interface AppSidebarShellProps {
  locale: Locale;
  children: ReactNode;
}

type AppNavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export function AppSidebarShell({ locale, children }: AppSidebarShellProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const copy = getShellCopy(locale);
  const items = useMemo<AppNavItem[]>(
    () => [
      { href: "/dashboard", label: copy.dashboard, description: copy.dashboardDescription, icon: LayoutDashboard },
      { href: "/studio", label: copy.studio, description: copy.studioDescription, icon: Sparkles },
      { href: "/billing", label: copy.billing, description: copy.billingDescription, icon: CreditCard }
    ],
    [copy]
  );

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="page-container py-6 lg:py-7">
      <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{copy.workspace}</p>
          <p className="text-sm text-muted-foreground">{copy.workspaceHint}</p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold shadow-sm"
          aria-label={copy.openMenu}
        >
          <Menu className="h-4 w-4" />
          {copy.menu}
        </button>
      </div>

      {isOpen && <button type="button" aria-label={copy.closeMenu} className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm lg:hidden" onClick={() => setIsOpen(false)} />}

      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside
          className={cn(
            "fixed inset-y-0 z-50 w-[min(22rem,calc(100vw-2rem))] border-border bg-card p-4 shadow-2xl transition-transform duration-200 lg:sticky lg:top-[5.7rem] lg:z-auto lg:h-[calc(100vh-7.2rem)] lg:w-auto lg:translate-x-0 lg:rounded-3xl lg:border lg:shadow-sm",
            locale === "ar" ? "right-0 border-l" : "left-0 border-r",
            isOpen ? "translate-x-0" : locale === "ar" ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{copy.workspace}</p>
              <h2 className="mt-1 text-lg font-extrabold tracking-tight">{copy.title}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{copy.subtitle}</p>
            </div>
            <button type="button" className="focus-ring rounded-lg p-2 hover:bg-secondary lg:hidden" onClick={() => setIsOpen(false)} aria-label={copy.closeMenu}>
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="grid gap-2" aria-label={copy.title}>
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  locale={locale}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group rounded-2xl border p-3 transition",
                    active
                      ? "border-primary/25 bg-primary text-primary-foreground shadow-lg shadow-primary/15"
                      : "border-transparent text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <span className="flex items-start gap-3">
                    <span className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", active ? "bg-white/15" : "bg-background text-primary")}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold">{item.label}</span>
                      <span className={cn("mt-1 block text-xs leading-5", active ? "text-primary-foreground/75" : "text-muted-foreground")}>{item.description}</span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 rounded-2xl border border-border bg-background p-4">
            <p className="text-sm font-bold">{copy.tipTitle}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{copy.tipBody}</p>
          </div>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

function isActive(pathname: string, href: string) {
  const normalized = pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
  return normalized === href || normalized.startsWith(`${href}/`);
}

function getShellCopy(locale: Locale) {
  if (locale === "ar") {
    return {
      workspace: "مساحة العمل",
      workspaceHint: "روابط التطبيق داخل القائمة الجانبية فقط.",
      title: "ApplyKit App",
      subtitle: "تنقل سريع بين لوحة التحكم، الاستديو، والفواتير بدون تشتيت.",
      dashboard: "لوحة التحكم",
      dashboardDescription: "النسخ، المؤشرات، والاستخدام.",
      studio: "الاستديو",
      studioDescription: "المحادثة، ATS، والنتيجة المباشرة.",
      billing: "الفواتير",
      billingDescription: "الخطة، الاستهلاك، والترقية.",
      tipTitle: "قاعدة UX",
      tipBody: "ابدأ من الوظيفة، ثم حسّن نسخة السيرة بناءً على المطابقة الحقيقية.",
      menu: "القائمة",
      openMenu: "فتح القائمة الجانبية",
      closeMenu: "إغلاق القائمة الجانبية"
    };
  }

  return {
    workspace: "Workspace",
    workspaceHint: "App links live in the sidebar only.",
    title: "ApplyKit App",
    subtitle: "Move between dashboard, studio, and billing without visual noise.",
    dashboard: "Dashboard",
    dashboardDescription: "Versions, metrics, and usage.",
    studio: "Studio",
    studioDescription: "Chat, ATS, and live output.",
    billing: "Billing",
    billingDescription: "Plan, usage, and upgrades.",
    tipTitle: "UX rule",
    tipBody: "Start from the job, then optimize a resume version against real matching signals.",
    menu: "Menu",
    openMenu: "Open sidebar",
    closeMenu: "Close sidebar"
  };
}
