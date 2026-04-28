// Page documentation: Privacy page defines the starter's current local-first behavior and future production responsibilities.
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";

export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const isAr = locale === "ar";

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Card className="p-6">
        <p className="mb-2 text-sm font-semibold text-primary">{isAr ? "توثيق الصفحة" : "Page documentation"}</p>
        <h1 className="text-3xl font-extrabold">{isAr ? "الخصوصية" : "Privacy"}</h1>
        <div className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{isAr ? "هذه النسخة تحفظ المسودة محليًا داخل متصفح المستخدم ولا تضيف قاعدة بيانات للحسابات بعد." : "This starter saves drafts locally in the user's browser and does not add an accounts database yet."}</p>
          <p>{isAr ? "عند تحويله إلى منتج إنتاجي، أضف سياسة خصوصية واضحة، تشفيرًا مناسبًا، صلاحيات وصول، وحذف بيانات عند الطلب." : "When turning it into a production product, add a clear privacy policy, suitable encryption, access controls, and data deletion on request."}</p>
        </div>
      </Card>
    </main>
  );
}
