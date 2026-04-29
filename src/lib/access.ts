import type { AuthUser } from "./server/auth";

export type AppRouteKey = "home" | "studio" | "templates" | "dashboard" | "pricing" | "billing" | "results" | "faq";
export type AccessLevel = "public" | "auth" | "guest" | "admin";

export interface NavigationItem {
  href: string;
  key: AppRouteKey;
  access: AccessLevel;
}

export const navigationItems: NavigationItem[] = [
  { href: "/", key: "home", access: "public" },
  { href: "/studio", key: "studio", access: "public" },
  { href: "/templates", key: "templates", access: "public" },
  { href: "/dashboard", key: "dashboard", access: "auth" },
  { href: "/pricing", key: "pricing", access: "public" },
  { href: "/billing", key: "billing", access: "auth" },
  { href: "/results", key: "results", access: "public" },
  { href: "/faq", key: "faq", access: "public" }
];

export function canAccess(access: AccessLevel, user: AuthUser | null) {
  if (access === "public") return true;
  if (access === "guest") return !user;
  if (access === "auth") return Boolean(user);
  return user?.role === "admin";
}

export function getVisibleNavigationItems(user: AuthUser | null) {
  return navigationItems.filter((item) => canAccess(item.access, user));
}
