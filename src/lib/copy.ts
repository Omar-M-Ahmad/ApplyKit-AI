import type { ApplicationStatus, LocalizedText, TemplateCategory } from "./types";

export const authCopy = {
  badge: { en: "Secure workspace", ar: "مساحة عمل آمنة" },
  title: { en: "Save every resume version to your account.", ar: "احفظ كل نسخ السيرة داخل حسابك." },
  subtitle: {
    en: "Create an account or sign in to sync Studio versions, dashboard data, and exported application kits through the database.",
    ar: "أنشئ حسابًا أو سجل الدخول لمزامنة نسخ الاستوديو وبيانات اللوحة وحزم التقديم عبر قاعدة البيانات."
  },
  loginPanelTitle: { en: "Welcome back to your job application workspace.", ar: "مرحبًا بعودتك إلى مساحة التقديم الذكية." },
  registerPanelTitle: { en: "Build stronger applications from the first session.", ar: "ابدأ ببناء ملفات تقديم أقوى من أول جلسة." },
  panelSubtitle: {
    en: "Keep your CV versions, ATS checks, cover letters, and job-specific improvements in one focused account.",
    ar: "احفظ نسخ السيرة، فحص ATS، خطابات التقديم، والتحسينات الخاصة بكل وظيفة داخل حساب واحد واضح."
  },
  panelPointOne: { en: "Job-specific resume versions", ar: "نسخ سيرة مخصصة لكل وظيفة" },
  panelPointTwo: { en: "Clear ATS improvement history", ar: "سجل واضح لتحسينات ATS" },
  panelPointThree: { en: "Clean Arabic and English workflow", ar: "تجربة عربية وإنجليزية مرتبة" },
  loginSubtitle: {
    en: "Sign in to continue improving saved applications.",
    ar: "سجل الدخول للمتابعة على ملفات التقديم المحفوظة."
  },
  registerSubtitle: {
    en: "Create your account and keep every application kit synced.",
    ar: "أنشئ حسابك واحفظ كل حزم التقديم بشكل منظم."
  },
  signIn: { en: "Sign in", ar: "تسجيل الدخول" },
  createAccount: { en: "Create account", ar: "إنشاء حساب" },
  name: { en: "Name", ar: "الاسم" },
  email: { en: "Email address", ar: "البريد الإلكتروني" },
  password: { en: "Password", ar: "كلمة المرور" },
  rememberMe: { en: "Remember me", ar: "تذكرني" },
  forgotPassword: { en: "Forgot password?", ar: "نسيت كلمة المرور؟" },
  noAccount: { en: "Do not have an account?", ar: "لا تملك حسابًا؟" },
  hasAccount: { en: "Already have an account?", ar: "لديك حساب بالفعل؟" },
  legalPrefix: { en: "By continuing, you agree to our", ar: "بالمتابعة أنت توافق على" },
  terms: { en: "terms", ar: "الشروط" },
  privacy: { en: "privacy policy", ar: "سياسة الخصوصية" },
  and: { en: "and", ar: "و" },
  continue: { en: "Continue", ar: "متابعة" },
  working: { en: "Working...", ar: "جاري التنفيذ..." },
  success: { en: "Signed in. Redirecting to dashboard...", ar: "تم تسجيل الدخول. جارٍ فتح اللوحة..." },
  failed: { en: "Authentication failed.", ar: "فشلت عملية تسجيل الدخول." }
} satisfies Record<string, LocalizedText>;

export const authStatusCopy = {
  signIn: { en: "Sign in", ar: "دخول" },
  logout: { en: "Logout", ar: "خروج" }
} satisfies Record<string, LocalizedText>;

export const appShellCopy = {
  workspace: { en: "Workspace", ar: "مساحة العمل" },
  title: { en: "Application command center", ar: "مركز إدارة التقديم" },
  subtitle: {
    en: "Move between saved versions, Studio work, billing, and account preferences without mixing guest pages with app pages.",
    ar: "تنقّل بين النسخ، الاستوديو، الفوترة، وتفضيلات الحساب بدون خلط صفحات الزوار مع صفحات التطبيق."
  },
  navigation: { en: "Application navigation", ar: "تنقل التطبيق" },
  signedIn: { en: "Signed in workspace", ar: "مساحة مستخدم مسجل" },
  language: { en: "Language", ar: "اللغة" },
  theme: { en: "Theme", ar: "الوضع" },
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  studio: { en: "Studio", ar: "الاستوديو" },
  jobDetails: { en: "Job match", ar: "مطابقة الوظيفة" },
  versions: { en: "Versions", ar: "النسخ" },
  openSidebar: { en: "Open sidebar", ar: "فتح القائمة الجانبية" },
  closeSidebar: { en: "Close sidebar", ar: "إغلاق القائمة الجانبية" },
  loading: { en: "Preparing workspace...", ar: "جاري تجهيز الصفحة..." },
  templates: { en: "Templates", ar: "القوالب" },
  billing: { en: "Billing", ar: "الفوترة" },
  settings: { en: "Settings", ar: "الإعدادات" },
  profile: { en: "Profile", ar: "الصفحة الشخصية" }
} satisfies Record<string, LocalizedText>;

export const settingsCopy = {
  eyebrow: { en: "Account settings", ar: "إعدادات الحساب" },
  title: { en: "Control your profile and workspace defaults.", ar: "تحكّم بملفك وتفضيلات مساحة العمل." },
  subtitle: {
    en: "Update your name, email, preferred language, and visual mode. These values are saved to your account and reused after login.",
    ar: "عدّل الاسم، البريد، اللغة المفضلة، والوضع البصري. يتم حفظ هذه القيم في حسابك واستخدامها بعد تسجيل الدخول."
  },
  profileTitle: { en: "Profile information", ar: "معلومات الملف الشخصي" },
  preferencesTitle: { en: "Workspace preferences", ar: "تفضيلات مساحة العمل" },
  name: { en: "Full name", ar: "الاسم الكامل" },
  email: { en: "Email address", ar: "البريد الإلكتروني" },
  language: { en: "Preferred language", ar: "اللغة المفضلة" },
  theme: { en: "Preferred mode", ar: "الوضع المفضل" },
  english: { en: "English", ar: "الإنجليزية" },
  arabic: { en: "Arabic", ar: "العربية" },
  system: { en: "System", ar: "حسب النظام" },
  light: { en: "Light", ar: "نهاري" },
  dark: { en: "Dark", ar: "ليلي" },
  save: { en: "Save changes", ar: "حفظ التعديلات" },
  saving: { en: "Saving...", ar: "جاري الحفظ..." },
  saved: { en: "Settings saved.", ar: "تم حفظ الإعدادات." },
  failed: { en: "Could not save settings.", ar: "تعذر حفظ الإعدادات." },
  noteTitle: { en: "How preferences are applied", ar: "كيف يتم تطبيق التفضيلات" },
  noteBody: {
    en: "The selected language and mode are stored on your account, then mirrored locally for a faster first paint on the next visit.",
    ar: "يتم حفظ اللغة والوضع داخل حسابك، ثم مزامنتها محليًا لتسريع تحميل الواجهة في الزيارات القادمة."
  },
  billingTitle: { en: "Billing settings", ar: "إعدادات الفاتورة" },
  billingBody: { en: "Review your active plan and open billing controls from one protected place.", ar: "راجع خطتك الحالية وافتح أدوات الفوترة من مكان محمي واحد." },
  openBilling: { en: "Open billing", ar: "فتح الفوترة" },
  accountTitle: { en: "Name, email, language, and mode", ar: "الاسم والبريد واللغة والوضع" },
  autoSaved: { en: "Preference saved automatically.", ar: "تم حفظ التفضيل تلقائيًا." },
  passwordTitle: { en: "Change password", ar: "تغيير كلمة المرور" },
  passwordBody: { en: "Update your account password. Use a strong password that is not reused elsewhere.", ar: "حدّث كلمة مرور حسابك. استخدم كلمة قوية وغير مستخدمة في مكان آخر." },
  currentPassword: { en: "Current password", ar: "كلمة المرور الحالية" },
  newPassword: { en: "New password", ar: "كلمة المرور الجديدة" },
  confirmPassword: { en: "Confirm new password", ar: "تأكيد كلمة المرور الجديدة" },
  passwordUpdated: { en: "Password updated.", ar: "تم تغيير كلمة المرور." },
  passwordMismatch: { en: "New passwords do not match.", ar: "كلمتا المرور غير متطابقتين." },
  updatePassword: { en: "Update password", ar: "تحديث كلمة المرور" }
} satisfies Record<string, LocalizedText>;

export const dashboardCopy = {
  eyebrow: { en: "Application dashboard", ar: "لوحة ملفات التقديم" },
  title: { en: "Manage every resume version from one simple place.", ar: "أدر كل نسخ السيرة الذاتية من مكان واحد بسيط." },
  subtitle: {
    en: "Review saved CV versions, continue editing the right application kit, and export the current package when it is ready.",
    ar: "راجع نسخ السيرة المحفوظة، أكمل تعديل حزمة التقديم المناسبة، وصدّرها عندما تصبح جاهزة."
  },
  emptyTitle: { en: "No saved application kits yet.", ar: "لا توجد حزم تقديم محفوظة بعد." },
  emptyBody: {
    en: "Open the Studio, answer the interview questions, then save your first resume version.",
    ar: "افتح الاستوديو، أجب على أسئلة المقابلة، ثم احفظ أول نسخة من السيرة."
  },
  openStudio: { en: "Open Studio", ar: "افتح الاستوديو" },
  signIn: { en: "Sign in to sync", ar: "سجل الدخول للمزامنة" },
  continueEditing: { en: "Continue editing", ar: "متابعة التعديل" },
  exportKit: { en: "Export kit", ar: "تصدير الحزمة" },
  versions: { en: "Saved versions", ar: "النسخ المحفوظة" },
  averageAts: { en: "Average ATS", ar: "متوسط ATS" },
  bestMatch: { en: "Best match", ar: "أفضل تطابق" },
  targetCompany: { en: "Target company", ar: "الشركة المستهدفة" },
  template: { en: "Template", ar: "القالب" },
  missing: { en: "Missing keywords", ar: "كلمات مفقودة" },
  updated: { en: "Updated", ar: "آخر تعديل" },
  noCompany: { en: "No company set", ar: "لا توجد شركة محددة" },
  notSet: { en: "Not set", ar: "غير محدد" },
  savedLocally: { en: "Saved locally", ar: "محفوظ محليًا" },
  savedToAccount: { en: "Saved to account", ar: "محفوظ في الحساب" },
  syncHint: {
    en: "Sign in to move from browser-only storage to database-backed persistence.",
    ar: "سجل الدخول للانتقال من الحفظ داخل المتصفح إلى حفظ مدعوم بقاعدة البيانات."
  },
  cloudReady: { en: "Database sync active", ar: "مزامنة قاعدة البيانات مفعلة" },
  plan: { en: "Plan", ar: "الخطة" },
  usage: { en: "Usage", ar: "الاستخدام" },
  unlimited: { en: "Unlimited", ar: "غير محدود" },
  upgrade: { en: "Upgrade", ar: "ترقية" },
  status: { en: "Status", ar: "الحالة" },
  followUp: { en: "Follow-up", ar: "المتابعة" },
  applied: { en: "Applied", ar: "تم التقديم" },
  interview: { en: "Interview", ar: "المقابلة" },
  recruiter: { en: "Recruiter", ar: "مسؤول التوظيف" },
  nextAction: { en: "Next action", ar: "الإجراء التالي" },
  source: { en: "Source", ar: "المصدر" },
  noNextAction: { en: "No next action set", ar: "لا يوجد إجراء تالٍ" }
} satisfies Record<string, LocalizedText>;

export const applicationStatusLabels: Record<ApplicationStatus, LocalizedText> = {
  draft: { en: "Draft", ar: "مسودة" },
  saved: { en: "Saved", ar: "محفوظة" },
  applied: { en: "Applied", ar: "تم التقديم" },
  interviewing: { en: "Interviewing", ar: "مرحلة المقابلات" },
  offer: { en: "Offer", ar: "عرض عمل" },
  rejected: { en: "Rejected", ar: "مرفوضة" }
};

export const planCopy = {
  usageTitle: { en: "Plan usage", ar: "استخدام الخطة" },
  usageDescription: {
    en: "Launch free mode can keep limits open while the product earns trust; turn limits back on later for paid tiers.",
    ar: "يمكن لوضع الإطلاق المجاني إبقاء الحدود مفتوحة حتى يكتسب المنتج الثقة؛ ثم تعيد تفعيل الحدود لاحقًا للخطط المدفوعة."
  },
  resumeVersions: { en: "Resume versions", ar: "نسخ السيرة" },
  aiJobAnalyses: { en: "AI job analyses", ar: "تحليلات الوظيفة بالذكاء الاصطناعي" },
  pdfExports: { en: "PDF exports", ar: "تصدير PDF" },
  limitReached: {
    en: "Free limit reached. Upgrade to create more job-specific versions.",
    ar: "وصلت إلى حد الخطة المجانية. قم بالترقية لإنشاء نسخ أكثر لكل وظيفة."
  },
  upgradeCta: { en: "View plans", ar: "عرض الخطط" },
  currentPlan: { en: "Current plan", ar: "الخطة الحالية" }
} satisfies Record<string, LocalizedText>;


export const templateFilters: Array<{ id: TemplateCategory; label: LocalizedText }> = [
  { id: "all", label: { en: "All", ar: "الكل" } },
  { id: "ats", label: { en: "ATS", ar: "ATS" } },
  { id: "tech", label: { en: "Tech", ar: "تقني" } },
  { id: "executive", label: { en: "Executive", ar: "تنفيذي" } },
  { id: "creative", label: { en: "Creative", ar: "إبداعي" } },
  { id: "arabic", label: { en: "Arabic RTL", ar: "عربي RTL" } },
  { id: "entry", label: { en: "Entry Level", ar: "بداية مهنية" } }
];

export const templateGridCopy = {
  previewTitle: { en: "Live template preview", ar: "معاينة القالب" },
  previewHint: { en: "Preview and select the layout before building the CV in Studio.", ar: "عاين القالب واختر الشكل قبل بناء السيرة داخل الاستوديو." },
  selectedForStudio: { en: "Saved for Studio", ar: "تم حفظه للاستوديو" },
  openStudio: { en: "Open Studio", ar: "افتح الاستوديو" },
  templateChoice: { en: "Current template", ar: "القالب الحالي" },
  bestFor: { en: "Best for", ar: "مناسب لـ" },
  previewDialogHint: { en: "Full-size preview with the same structure that Studio will use.", ar: "معاينة كبيرة بنفس البنية التي سيستخدمها الاستوديو." },
  closePreview: { en: "Close preview", ar: "إغلاق المعاينة" },
  selectedBadge: { en: "Selected for Studio", ar: "محدد للاستوديو" }
} satisfies Record<string, LocalizedText>;

export const billingCopy = {
  eyebrow: { en: "Billing", ar: "الفوترة" },
  title: { en: "Plan, limits, and account access in one place.", ar: "الخطة والحدود وصلاحيات الحساب في مكان واحد." },
  subtitle: {
    en: "Review your current plan, monitor monthly usage, and upgrade when the free workspace becomes too small.",
    ar: "راجع خطتك الحالية، تابع الاستخدام الشهري، وقم بالترقية عندما تصبح المساحة المجانية محدودة."
  },
  upgradePro: { en: "Upgrade to Pro", ar: "الترقية إلى Pro" },
  upgradeTeam: { en: "Contact / Team plan", ar: "خطة الفريق" },
  manageBilling: { en: "Manage billing", ar: "إدارة الفوترة" },
  notConfigured: {
    en: "Billing is not configured yet. Add RevenueCat purchase links and webhook authorization in .env.local.",
    ar: "الفوترة غير مفعلة بعد. أضف روابط الشراء من RevenueCat وقيمة Authorization الخاصة بالـ Webhook في .env.local."
  },
  serverLimits: { en: "Server-side limits", ar: "حدود من السيرفر" },
  serverLimitsBody: {
    en: "Resume versions, AI job analyses, and PDF exports are checked on the server for signed-in accounts.",
    ar: "نسخ السيرة، تحليلات الوظيفة، وتصدير PDF يتم فحص حدودها من السيرفر للحسابات المسجلة."
  },
  role: { en: "Role", ar: "الصلاحية" }
} satisfies Record<string, LocalizedText>;

export const revenueCatSetupCopy = {
  title: { en: "RevenueCat setup guide", ar: "دليل إعداد RevenueCat" },
  subtitle: {
    en: "Use RevenueCat Web Billing or Web Purchase Links so the app redirects users to RevenueCat-hosted checkout and keeps access synced through webhooks.",
    ar: "استخدم RevenueCat Web Billing أو Web Purchase Links حتى يوجّه التطبيق المستخدمين إلى دفع مستضاف لدى RevenueCat ويزامن الصلاحيات عبر Webhooks."
  },
  publicApiKey: { en: "Web public API key", ar: "مفتاح Web العام" },
  secretApiKey: { en: "Secret API key", ar: "المفتاح السري" },
  proPurchaseLink: { en: "Pro purchase link", ar: "رابط شراء Pro" },
  teamPurchaseLink: { en: "Team purchase link", ar: "رابط شراء Team" },
  customerPortalUrl: { en: "Customer portal / dashboard URL", ar: "رابط بوابة العميل / لوحة RevenueCat" },
  webhookAuthorization: { en: "Webhook Authorization header", ar: "قيمة Authorization للـ Webhook" },
  entitlementId: { en: "Pro entitlement id", ar: "معرّف صلاحية Pro" },
  configured: { en: "Configured", ar: "مضبوط" },
  missing: { en: "Missing", ar: "غير موجود" },
  stepsTitle: { en: "RevenueCat connection checklist", ar: "قائمة ربط RevenueCat" },
  publicKeyPath: {
    en: "RevenueCat → Project settings → API keys. Use the public Web Billing key only on the client when you later add the Web SDK.",
    ar: "RevenueCat → Project settings → API keys. استخدم مفتاح Web Billing العام فقط في جهة العميل إذا أضفت Web SDK لاحقًا."
  },
  secretKeyPath: {
    en: "RevenueCat → Project settings → API keys. Keep the secret key server-only for REST API status checks or future entitlement sync.",
    ar: "RevenueCat → Project settings → API keys. احتفظ بالمفتاح السري في السيرفر فقط لفحص حالة الاشتراك أو مزامنة الصلاحيات لاحقًا."
  },
  purchaseLinkPath: {
    en: "RevenueCat → Web Billing → Web Purchase Links. Create one hosted link per plan, then paste it into .env.local.",
    ar: "RevenueCat → Web Billing → Web Purchase Links. أنشئ رابطًا مستضافًا لكل خطة ثم ضعه في .env.local."
  },
  portalPath: {
    en: "Use your RevenueCat customer portal URL when available. Otherwise keep the dashboard URL: https://app.revenuecat.com/.",
    ar: "استخدم رابط بوابة العميل من RevenueCat عند توفره. وإلا اترك رابط لوحة التحكم: https://app.revenuecat.com/."
  },
  webhookPath: {
    en: "RevenueCat → Integrations → Webhooks. Set your endpoint to /api/billing/webhook and configure the same Authorization value as REVENUECAT_WEBHOOK_AUTHORIZATION.",
    ar: "RevenueCat → Integrations → Webhooks. اجعل endpoint هو /api/billing/webhook واضبط نفس قيمة Authorization داخل REVENUECAT_WEBHOOK_AUTHORIZATION."
  },
  entitlementPath: {
    en: "RevenueCat → Product catalog → Entitlements. Use a stable entitlement id such as pro and attach paid products to it.",
    ar: "RevenueCat → Product catalog → Entitlements. استخدم معرفًا ثابتًا مثل pro واربط المنتجات المدفوعة به."
  },
  sandboxNote: {
    en: "RevenueCat Web Billing can use RevenueCat-hosted checkout while RevenueCat manages subscription lifecycle and the customer portal.",
    ar: "RevenueCat Web Billing يمكنه استخدام دفع مستضاف لدى RevenueCat بينما تدير RevenueCat دورة حياة الاشتراك وبوابة العميل."
  },
  dashboardButton: { en: "Open RevenueCat", ar: "افتح RevenueCat" },
  webhookEndpoint: { en: "Webhook endpoint", ar: "رابط Webhook" },
  envTitle: { en: "Copy into .env.local", ar: "انسخ إلى .env.local" }
} satisfies Record<string, LocalizedText>;
