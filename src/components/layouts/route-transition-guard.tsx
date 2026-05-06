"use client";

import { Loader2 } from "lucide-react";
import { usePathname } from "@/i18n/routing";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * RouteTransitionGuard
 *
 * Purpose:
 * - Shows a light page lock while authenticated users navigate between app pages.
 * - Prevents repeated clicks during route transitions without changing page layouts.
 */
export function RouteTransitionGuard({ label }: { label: string }) {
  const pathname = usePathname();
  const [isChangingRoute, setIsChangingRoute] = useState(false);

  useEffect(() => {
    setIsChangingRoute(false);
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;

      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (anchor.dataset.noTransition === "true") return;

      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;

      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      if (`${destination.pathname}${destination.search}` === `${window.location.pathname}${window.location.search}`) return;

      setIsChangingRoute(true);
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return (
    <div
      aria-hidden={!isChangingRoute}
      className={cn(
        "pointer-events-none fixed inset-0 z-[80] grid place-items-center bg-background/45 opacity-0 backdrop-blur-[2px] transition duration-150",
        isChangingRoute && "pointer-events-auto opacity-100"
      )}
    >
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold shadow-2xl">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        {label}
      </div>
    </div>
  );
}
