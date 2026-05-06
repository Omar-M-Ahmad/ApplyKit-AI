import { Card } from "@/components/ui/card";

/**
 * Authenticated app loading state.
 *
 * Purpose:
 * - Shows a stable skeleton while app routes stream or wait for account-scoped data.
 */
export default function AppLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_0.7fr] lg:items-end">
        <div className="space-y-3">
          <div className="h-5 w-36 animate-pulse rounded-full bg-secondary" />
          <div className="h-9 w-3/4 animate-pulse rounded-2xl bg-secondary" />
          <div className="h-4 w-2/3 animate-pulse rounded-full bg-secondary" />
        </div>
        <Card className="h-28 animate-pulse bg-secondary/55" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="h-32 animate-pulse bg-secondary/55" />
        <Card className="h-32 animate-pulse bg-secondary/55" />
        <Card className="h-32 animate-pulse bg-secondary/55" />
      </div>
      <Card className="h-96 animate-pulse bg-secondary/55" />
    </div>
  );
}
