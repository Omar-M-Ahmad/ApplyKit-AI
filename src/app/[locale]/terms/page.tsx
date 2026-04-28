// Page documentation: Terms page sets responsible expectations and avoids employment guarantees.
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";

export default async function TermsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const isAr = locale === "ar";

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Card className="p-6">
        <p className="mb-2 text-sm font-semibold text-primary">{isAr ? "توثيق الصفحة" : "Page documentation"}</p>
        <h1 className="text-3xl font-extrabold">{isAr ? "الشروط" : "Terms"}</h1>
        <div className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{isAr ? "ApplyKit AI يساعد على تحسين عرض الخبرة وملاءمة الملف مع الوظيفة، لكنه لا يضمن الحصول على وظيفة أو مقابلة." : "ApplyKit AI helps improve presentation and job alignment, but it does not guarantee interviews or job offers."}</p>
          <p>{isAr ? "يجب على المستخدم مراجعة كل مخرج قبل استخدامه في تقديم رسمي." : "Users should review every generated output before using it in an official application."}</p>
        </div>
      </Card>
    </main>
  );
}
