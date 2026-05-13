"use client";

import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { CreditCard, FileText, KeyRound, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Settings, Sparkles, Target, X, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";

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

const COLLAPSED_STORAGE_KEY = "applykit:sidebar-collapsed";

/**
 * Authenticated app shell.
 *
 * Keeps app navigation in a real sidebar: fixed and collapsible on desktop,
 * drawer-based on small screens, and never duplicated into the top bar.
 */
export function AppSidebarShell({ locale, children }: AppSidebarShellProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const copy = getShellCopy(locale);
  const items = useMemo<AppNavItem[]>(
    () => [
      { href: "/dashboard", label: copy.dashboard, description: copy.dashboardDescription, icon: LayoutDashboard },
      { href: "/studio", label: copy.studio, description: copy.studioDescription, icon: Sparkles },
      { href: "/studio/job", label: copy.jobMatch, description: copy.jobMatchDescription, icon: Target },
      { href: "/studio/versions", label: copy.versions, description: copy.versionsDescription, icon: FileText },
      { href: "/billing", label: copy.billing, description: copy.billingDescription, icon: CreditCard },
      { href: "/settings", label: copy.settings, description: copy.settingsDescription, icon: Settings },
      { href: "/settings/password", label: copy.password, description: copy.passwordDescription, icon: KeyRound }
    ],
    [copy]
  );

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const stored = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
    if (stored === "true") setIsCollapsed(true);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(COLLAPSED_STORAGE_KEY, String(isCollapsed));
  }, [isCollapsed]);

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

      {isOpen && (
        <button
          type="button"
          aria-label={copy.closeMenu}
          className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={cn("grid gap-6 transition-[grid-template-columns] duration-200", isCollapsed ? "lg:grid-cols-[5.25rem_minmax(0,1fr)]" : "lg:grid-cols-[22rem_minmax(0,1fr)]")}>
        <aside
          className={cn(
            "fixed inset-y-0 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col border-border bg-card p-4 shadow-2xl transition-all duration-200 lg:sticky lg:top-[5.7rem] lg:z-auto lg:h-[calc(100vh-6.5rem)] overflow-hidden lg:translate-x-0 lg:rounded-3xl lg:border lg:shadow-sm",
            isCollapsed && "lg:w-21 lg:p-3",
            locale === "ar" ? "right-0 border-l" : "left-0 border-r",
            isOpen ? "translate-x-0" : locale === "ar" ? "translate-x-full lg:translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <div className={cn("mb-5 flex items-start justify-between gap-3", isCollapsed && "lg:justify-center")}>
            <div className={cn(isCollapsed && "lg:hidden")}>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{copy.workspace}</p>
              <h2 className="mt-1 text-lg font-extrabold tracking-tight">{copy.title}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{copy.subtitle}</p>
            </div>
            <button type="button" className="focus-ring rounded-lg p-2 hover:bg-secondary lg:hidden" onClick={() => setIsOpen(false)} aria-label={copy.closeMenu}>
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="focus-ring hidden rounded-xl border border-border bg-background p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground lg:inline-flex"
              onClick={() => setIsCollapsed((value) => !value)}
              aria-label={isCollapsed ? copy.expandSidebar : copy.collapseSidebar}
              title={isCollapsed ? copy.expandSidebar : copy.collapseSidebar}
            >
              {isCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 [scrollbar-gutter:stable]">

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
                    title={isCollapsed ? item.label : undefined}
                    className={cn(
                      "group rounded-2xl border p-3 transition",
                      isCollapsed && "lg:flex lg:h-12 lg:items-center lg:justify-center lg:p-0",
                      active
                        ? "border-primary/25 bg-primary text-primary-foreground shadow-lg shadow-primary/15"
                        : "border-transparent text-muted-foreground hover:border-border hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <span className={cn("flex items-start gap-3", isCollapsed && "lg:items-center lg:justify-center")}>
                      <span className={cn("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", isCollapsed && "lg:mt-0", active ? "bg-white/15" : "bg-background text-primary")}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className={cn("min-w-0", isCollapsed && "lg:hidden")}>
                        <span className="block text-sm font-bold">{item.label}</span>
                        <span className={cn("mt-1 block text-xs leading-5", active ? "text-primary-foreground/75" : "text-muted-foreground")}>{item.description}</span>
                      </span>
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className={cn("shrink-0 rounded-2xl border border-border bg-background p-4", isCollapsed && "lg:hidden")}>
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
  if (href === "/studio") return normalized === "/studio";
  if (href === "/settings") return normalized === "/settings";
  return normalized === href || normalized.startsWith(`${href}/`);
}

function getShellCopy(locale: Locale) {
  if (locale === "ar") {
    return {
      workspace: "مساحة العمل",
      workspaceHint: "روابط التطبيق داخل القائمة الجانبية فقط.",
      title: "ApplyKit App",
      subtitle: "تنقل سريع وواضح بدون ازدحام في الشريط العلوي.",
      dashboard: "لوحة التحكم",
      dashboardDescription: "نظرة خفيفة على النسخ والاستخدام.",
      studio: "الاستديو",
      studioDescription: "محادثة ونتيجة مباشرة في نفس الشاشة.",
      jobMatch: "مطابقة الوظيفة",
      jobMatchDescription: "قارن الوظيفة مع نسخة السيرة.",
      versions: "نسخ السيرة",
      versionsDescription: "تعديل، فتح، حذف، ونسخ النسخ.",
      billing: "الفواتير",
      billingDescription: "الخطة، الاشتراك، وRevenueCat.",
      settings: "الإعدادات",
      settingsDescription: "الاسم، الإيميل، اللغة، والوضع.",
      password: "كلمة المرور",
      passwordDescription: "تغيير كلمة المرور بأمان.",
      tipTitle: "تلميح عملي",
      tipBody: "ابدأ من الوظيفة، ثم حسّن نسخة السيرة بناءً على المطابقة الحقيقية.",
      menu: "القائمة",
      openMenu: "فتح القائمة الجانبية",
      closeMenu: "إغلاق القائمة الجانبية",
      collapseSidebar: "تصغير القائمة الجانبية",
      expandSidebar: "تكبير القائمة الجانبية"
    };
  }

  return {
    workspace: "Workspace",
    workspaceHint: "App links live in the sidebar only.",
    title: "ApplyKit App",
    subtitle: "Focused app navigation without top-bar clutter.",
    dashboard: "Dashboard",
    dashboardDescription: "Light overview of versions and usage.",
    studio: "Studio",
    studioDescription: "Chat and live result in one screen.",
    jobMatch: "Job match",
    jobMatchDescription: "Compare a job with a resume version.",
    versions: "Resume versions",
    versionsDescription: "Edit, open, delete, and duplicate versions.",
    billing: "Billing",
    billingDescription: "Plan, subscription, and RevenueCat.",
    settings: "Settings",
    settingsDescription: "Name, email, language, and theme.",
    password: "Password",
    passwordDescription: "Change your password safely.",
    tipTitle: "Practical hint",
    tipBody: "Start from the job, then optimize the resume version against real matching signals.",
    menu: "Menu",
    openMenu: "Open sidebar",
    closeMenu: "Close sidebar",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar"
  };
}
