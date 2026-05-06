"use client";

import { useEffect } from "react";
import { SystemStatePage } from "@/components/system/state-page";

/**
 * Locale error boundary.
 *
 * Purpose:
 * - Captures runtime failures inside localized routes.
 * - Presents a branded recovery UI instead of the default Next.js error screen.
 */
export default function LocaleError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[route-error]", error);
  }, [error]);

  return <SystemStatePage kind="error" reset={reset} />;
}
