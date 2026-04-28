import type { InterviewQuestion, TemplateItem } from "./types";

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: "targetRole",
    icon: "briefcase",
    title: { en: "Target Role", ar: "الدور المستهدف" },
    helper: { en: "The job title you are applying for.", ar: "المسمى الوظيفي الذي تتقدم له." },
    placeholder: { en: "e.g., Senior Software Engineer", ar: "مثلاً: مهندس برمجيات أول" },
    defaultValue: "Senior Software Engineer"
  },
  {
    id: "experience",
    icon: "clock",
    title: { en: "Years of Experience", ar: "سنوات الخبرة" },
    helper: { en: "Your total professional experience.", ar: "إجمالي خبرتك المهنية." },
    placeholder: { en: "e.g., 6+ years", ar: "مثلاً: 6+ سنوات" },
    defaultValue: "6+ years"
  },
  {
    id: "skills",
    icon: "code",
    title: { en: "Top Skills", ar: "المهارات الأساسية" },
    helper: { en: "Technologies and tools you can defend in an interview.", ar: "التقنيات والأدوات التي تستطيع شرحها بثقة في المقابلة." },
    placeholder: { en: "JavaScript, React, Node.js, AWS", ar: "Laravel, Next.js, PostgreSQL, Docker" },
    defaultValue: "JavaScript, TypeScript, React, Node.js, AWS, PostgreSQL, Docker",
    multiline: true
  },
  {
    id: "projects",
    icon: "rocket",
    title: { en: "Strongest Projects", ar: "أقوى المشاريع" },
    helper: { en: "Projects that prove scope, complexity, and business value.", ar: "المشاريع التي تثبت الحجم والتعقيد والقيمة العملية." },
    placeholder: { en: "Describe your key projects", ar: "صف مشاريعك الرئيسية" },
    defaultValue: "TaskFlow — Project Management SaaS, InstaDeploy — Deployment Automation Tool",
    multiline: true
  },
  {
    id: "language",
    icon: "globe",
    title: { en: "Preferred Language", ar: "اللغة المفضلة" },
    helper: { en: "Choose the main language for the final output.", ar: "اختر اللغة الأساسية للمخرجات النهائية." },
    placeholder: { en: "English or Arabic", ar: "العربية أو الإنجليزية" },
    defaultValue: "English"
  },
  {
    id: "jobDescription",
    icon: "fileText",
    title: { en: "Target Job Description", ar: "الوصف الوظيفي المستهدف" },
    helper: { en: "Paste the job posting to extract relevant keywords.", ar: "الصق إعلان الوظيفة لاستخراج الكلمات المفتاحية المناسبة." },
    placeholder: { en: "Paste the job description here", ar: "الصق الوصف الوظيفي هنا" },
    defaultValue: "We are looking for a Senior Software Engineer with React, Node.js, AWS, CI/CD, Kubernetes, and microservices experience.",
    multiline: true
  },
  {
    id: "achievements",
    icon: "trendingUp",
    title: { en: "Achievements with Numbers", ar: "الإنجازات بالأرقام" },
    helper: { en: "Recruiters trust measurable results more than generic duties.", ar: "النتائج القابلة للقياس أقوى من وصف المهام العام." },
    placeholder: { en: "Improved API performance by 40%", ar: "حسّنت أداء API بنسبة 40%" },
    defaultValue: "Improved API performance by 40%, reduced deployment time by 60%, mentored 3 junior engineers.",
    multiline: true
  },
  {
    id: "careerGoal",
    icon: "target",
    title: { en: "Career Goal", ar: "الهدف المهني" },
    helper: { en: "What you want from the next role.", ar: "ما الذي تبحث عنه في دورك القادم." },
    placeholder: { en: "What are you looking for next?", ar: "ما الذي تبحث عنه في خطوتك القادمة؟" },
    defaultValue: "I want to build scalable SaaS products with strong engineering standards.",
    multiline: true
  }
];

export const templates: TemplateItem[] = [
  { id: "executive-clean", name: { en: "Executive Clean", ar: "تنفيذي نظيف" }, category: "executive", tags: ["ATS", "PDF"] },
  { id: "modern-tech", name: { en: "Modern Tech", ar: "تقني حديث" }, category: "tech", tags: ["Tech", "ATS"] },
  { id: "arabic-professional", name: { en: "Arabic Professional", ar: "عربي احترافي" }, category: "arabic", tags: ["RTL", "ATS"], rtlReady: true },
  { id: "compact-ats", name: { en: "Compact ATS", ar: "ATS مختصر" }, category: "ats", tags: ["ATS", "Compact"] },
  { id: "fresh-graduate", name: { en: "Fresh Graduate", ar: "خريج جديد" }, category: "entry", tags: ["Entry", "PDF"] },
  { id: "creative-profile", name: { en: "Creative Profile", ar: "ملف إبداعي" }, category: "creative", tags: ["Creative", "Portfolio"] },
  { id: "product-manager", name: { en: "Product Manager", ar: "مدير منتج" }, category: "executive", tags: ["PM", "Impact"] },
  { id: "developer-focus", name: { en: "Developer Focus", ar: "مطور برمجيات" }, category: "tech", tags: ["GitHub", "Projects"] }
];

export const faqItems = [
  {
    q: { en: "Does ApplyKit AI support Arabic and English?", ar: "هل يدعم ApplyKit AI العربية والإنجليزية؟" },
    a: { en: "Yes. The interface and the generated application kit support English LTR and Arabic RTL.", ar: "نعم. الواجهة والمخرجات تدعم الإنجليزية LTR والعربية RTL." }
  },
  {
    q: { en: "Can I tailor my CV to a job description?", ar: "هل يمكن ملاءمة السيرة الذاتية مع وصف وظيفة؟" },
    a: { en: "Yes. Paste the job description and the ATS review highlights missing keywords and alignment opportunities.", ar: "نعم. الصق الوصف الوظيفي وستظهر مراجعة ATS الكلمات المفقودة وفرص التحسين." }
  },
  {
    q: { en: "Does it generate cover letters?", ar: "هل ينشئ خطاب تقديم؟" },
    a: { en: "Yes. It prepares a cover letter draft based on your role, projects, achievements, and target company.", ar: "نعم. ينشئ مسودة خطاب تقديم بناءً على دورك ومشاريعك وإنجازاتك والشركة المستهدفة." }
  },
  {
    q: { en: "Is it ATS-friendly?", ar: "هل هو مناسب لأنظمة ATS؟" },
    a: { en: "The templates use clean sections and the review checks structure, keywords, and measurable impact.", ar: "القوالب تستخدم أقسامًا واضحة، والمراجعة تفحص البنية والكلمات المفتاحية والإنجازات القابلة للقياس." }
  },
  {
    q: { en: "Can I export to PDF?", ar: "هل يمكن التصدير إلى PDF؟" },
    a: { en: "Yes. The export action uses the browser print flow so users can save a clean PDF.", ar: "نعم. زر التصدير يستخدم مسار الطباعة في المتصفح لحفظ PDF نظيف." }
  },
  {
    q: { en: "Is my information private?", ar: "هل معلوماتي خاصة؟" },
    a: { en: "The current starter saves drafts locally in the browser. If you add accounts later, connect a proper database and privacy policy.", ar: "النسخة الحالية تحفظ المسودات محليًا في المتصفح. عند إضافة الحسابات لاحقًا يجب ربط قاعدة بيانات وسياسة خصوصية واضحة." }
  }
];
