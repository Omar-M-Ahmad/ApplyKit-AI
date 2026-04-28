import { Info } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Card } from "./card";

export async function PageDoc({ goal, features }: { goal: string; features: string }) {
  const t = await getTranslations("Common");

  return (
    <Card className="mb-6 flex gap-3 bg-primary/5 p-4 text-sm">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Info className="h-4 w-4" />
      </div>
      <div className="space-y-1 leading-6">
        <p className="font-semibold text-foreground">{t("pageDocumentation")}</p>
        <p className="text-muted-foreground"><span className="font-medium text-foreground">{t("goal")}:</span> {goal}</p>
        <p className="text-muted-foreground"><span className="font-medium text-foreground">{t("features")}:</span> {features}</p>
      </div>
    </Card>
  );
}
