import { SystemStatePage } from "@/components/system/state-page";

/**
 * Localized 404 page.
 *
 * Purpose:
 * - Gives missing routes a polished ApplyKit AI branded fallback.
 * - Keeps recovery simple with a clear path back to the localized homepage.
 */
export default function LocaleNotFound() {
  return <SystemStatePage kind="not-found" />;
}
