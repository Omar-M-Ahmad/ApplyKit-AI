"use client";

import { Globe } from "lucide-react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";

export function LanguageSwitch({ label }: { label: string }) {
  const locale = useLocale() as "en" | "ar";
  const pathname = usePathname();
  const nextLocale = locale === "en" ? "ar" : "en";

  return (
    <Link
      href={pathname}
      locale={nextLocale}
      aria-label="Switch language"
      className="focus-ring inline-flex h-8 items-center justify-center gap-2 rounded-lg bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent"
    >
      <Globe className="h-4 w-4" />
      <span>{label}</span>
    </Link>
  );
}
