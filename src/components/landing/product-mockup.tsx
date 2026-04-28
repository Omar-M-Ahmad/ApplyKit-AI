import { CheckCircle2, FileText, Linkedin, Mail, Shield, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/routing";

export function ProductMockup({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";

  return (
    <div className="rounded-[28px] border border-border bg-card p-3 paper-shadow">
      <div className="overflow-hidden rounded-[22px] border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">{isAr ? "استوديو AI" : "AI Studio"}</span>
          </div>
          <div className="flex gap-2">
            <Badge tone="success">ATS 92</Badge>
            <Badge tone="primary">{isAr ? "مطابقة 78%" : "78% match"}</Badge>
          </div>
        </div>
        <div className="grid min-h-[420px] md:grid-cols-[0.85fr_1.15fr]" dir={isAr ? "rtl" : "ltr"}>
          <div className="border-border bg-card p-4 md:border-e">
            <div className="mb-4">
              <p className="text-sm font-semibold">{isAr ? "مقابلة الذكاء الاصطناعي" : "AI Interview"}</p>
              <p className="mt-1 text-xs text-muted-foreground">{isAr ? "٥ من ٨ مكتملة" : "5 of 8 completed"}</p>
              <div className="mt-3 h-2 rounded-full bg-secondary"><div className="h-2 w-[62%] rounded-full bg-primary" /></div>
            </div>
            {[
              isAr ? "الدور المستهدف" : "Target role",
              isAr ? "المهارات" : "Top skills",
              isAr ? "الوصف الوظيفي" : "Job description",
              isAr ? "الإنجازات بالأرقام" : "Measured achievements"
            ].map((item, index) => (
              <div key={item} className="mb-2 rounded-xl border border-border bg-background p-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="text-xs font-medium">{item}</span>
                </div>
                {index === 2 && <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{isAr ? "الصق وصف الوظيفة لاستخراج الكلمات المفتاحية..." : "Paste the role description to extract keywords..."}</p>}
              </div>
            ))}
          </div>
          <div className="p-4">
            <div className="mb-3 flex gap-1 rounded-lg bg-secondary p-1">
              {[FileText, Linkedin, Mail, Shield].map((Icon, index) => (
                <div key={index} className={`flex-1 rounded-md py-2 text-center ${index === 0 ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                  <Icon className="mx-auto h-3.5 w-3.5" />
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex gap-4" dir={isAr ? "rtl" : "ltr"}>
                <div className="w-1/3 rounded-lg bg-[#071A33] p-3 text-white">
                  <div className="mb-3 h-10 w-10 rounded-full bg-white/15" />
                  <div className="mb-2 h-2 w-20 rounded bg-white/40" />
                  <div className="mb-5 h-2 w-16 rounded bg-white/25" />
                  <div className="space-y-2">
                    <div className="h-1.5 rounded bg-white/30" />
                    <div className="h-1.5 rounded bg-white/20" />
                    <div className="h-1.5 rounded bg-white/20" />
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-28 rounded bg-primary/30" />
                  <div className="space-y-1.5">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                    <div className="h-2 w-4/6 rounded bg-muted" />
                  </div>
                  <div className="h-3 w-24 rounded bg-primary/30" />
                  <div className="space-y-1.5">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-3/4 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                  </div>
                  <Badge tone="success">{isAr ? "جاهز لـ ATS" : "ATS-ready"}</Badge>
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-5 text-muted-foreground">
              {isAr ? "اقتراح AI: أضف ٢–٣ نتائج رقمية من آخر دور." : "AI insight: Add 2–3 measurable results from your latest role."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
