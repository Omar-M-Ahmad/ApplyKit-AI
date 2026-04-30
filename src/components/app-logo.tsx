import { Check } from "lucide-react";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";

export function AppLogo({ locale }: { locale: Locale }) {
  return (
    <Link href="/" locale={locale} className="flex shrink-0 items-center gap-2 sm:gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Check className="h-5 w-5" strokeWidth={3} />
      </span>
      <span className="hidden whitespace-nowrap text-lg font-semibold tracking-tight min-[420px]:inline">ApplyKit AI</span>
    </Link>
  );
}
