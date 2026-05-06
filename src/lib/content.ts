import type { InterviewQuestion, LocalizedText, TemplateItem } from "./types";

export const interviewQuestions: InterviewQuestion[] = [
  {
    id: "fullName",
    icon: "user",
    title: { en: "Full Name", ar: "الاسم الكامل" },
    helper: { en: "The name that should appear on the resume header.", ar: "الاسم الذي سيظهر في أعلى السيرة الذاتية." },
    placeholder: { en: "e.g., Arjun Chauhan", ar: "مثلاً: أرجون شوهان" },
    defaultValue: "Arjun Chauhan"
  },
  {
    id: "targetRole",
    icon: "briefcase",
    title: { en: "Target Role", ar: "الدور المستهدف" },
    helper: { en: "The job title you are applying for.", ar: "المسمى الوظيفي الذي تتقدم له." },
    placeholder: { en: "e.g., Senior Software Engineer", ar: "مثلاً: Senior Software Engineer" },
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
    id: "location",
    icon: "mapPin",
    title: { en: "Location", ar: "الموقع" },
    helper: { en: "City/country or remote preference shown in contact details.", ar: "المدينة/الدولة أو تفضيل العمل عن بعد كما يظهر في بيانات التواصل." },
    placeholder: { en: "e.g., San Francisco, CA", ar: "مثلاً: رام الله، فلسطين" },
    defaultValue: "San Francisco, CA"
  },
  {
    id: "email",
    icon: "mail",
    title: { en: "Email", ar: "البريد الإلكتروني" },
    helper: { en: "Use a professional email address.", ar: "استخدم بريدًا مهنيًا واضحًا." },
    placeholder: { en: "name@example.com", ar: "name@example.com" },
    defaultValue: "arjun@example.com"
  },
  {
    id: "phone",
    icon: "phone",
    title: { en: "Phone", ar: "رقم الهاتف" },
    helper: { en: "Add the phone number recruiters can use.", ar: "أضف رقم الهاتف الذي يستطيع مسؤولو التوظيف استخدامه." },
    placeholder: { en: "+1 (555) 123-4567", ar: "+972 50 000 0000" },
    defaultValue: "+1 (555) 123-4567"
  },
  {
    id: "linkedin",
    icon: "linkedin",
    title: { en: "LinkedIn URL", ar: "رابط LinkedIn" },
    helper: { en: "Add a clean LinkedIn profile URL.", ar: "أضف رابطًا واضحًا لحساب LinkedIn." },
    placeholder: { en: "linkedin.com/in/your-name", ar: "linkedin.com/in/your-name" },
    defaultValue: "linkedin.com/in/arjun"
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
    id: "education",
    icon: "graduationCap",
    title: { en: "Education", ar: "التعليم" },
    helper: { en: "Degree, major, university, and graduation year when relevant.", ar: "الشهادة، التخصص، الجامعة، وسنة التخرج عند الحاجة." },
    placeholder: { en: "B.S. Computer Science — Stanford University, 2018", ar: "بكالوريوس علوم الحاسب — جامعة ستانفورد، 2018" },
    defaultValue: "B.S. Computer Science — Stanford University, 2018"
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
  {
    id: "executive-clean",
    name: { en: "Executive Clean", ar: "تنفيذي نظيف" },
    description: { en: "A senior, boardroom-style CV with clear hierarchy and strong evidence sections.", ar: "قالب تنفيذي بهرمية واضحة وأقسام دليل قوية للأدوار القيادية." },
    category: "executive",
    tags: ["Leadership", "ATS", "Clean"],
    bestFor: { en: "Managers, founders, consultants, and senior specialists.", ar: "المدراء، المؤسسون، المستشارون، والمتخصصون أصحاب الخبرة." }
  },
  {
    id: "modern-tech",
    name: { en: "Modern Tech", ar: "تقني حديث" },
    description: { en: "A polished two-column tech profile that keeps projects, skills, and contact data easy to scan.", ar: "قالب تقني بعمودين يعرض المشاريع والمهارات وبيانات التواصل بسرعة ووضوح." },
    category: "tech",
    tags: ["Tech", "Projects", "ATS"],
    bestFor: { en: "Software engineers, SaaS builders, product engineers, and technical roles.", ar: "مهندسي البرمجيات، بناة SaaS، مهندسي المنتج، والأدوار التقنية." }
  },
  {
    id: "arabic-professional",
    name: { en: "Arabic Professional", ar: "عربي احترافي" },
    description: { en: "RTL-first structure with Arabic spacing, contact clarity, and professional local-market feel.", ar: "قالب RTL أولًا بمسافات عربية مضبوطة ووضوح عالٍ لبيانات التواصل." },
    category: "arabic",
    tags: ["RTL", "Arabic", "ATS"],
    bestFor: { en: "Arabic applications and local hiring workflows.", ar: "التقديمات العربية وسوق العمل المحلي." },
    rtlReady: true
  },
  {
    id: "compact-ats",
    name: { en: "Compact ATS", ar: "ATS مختصر" },
    description: { en: "One-page, low-noise layout optimized for parsing, keywords, and fast recruiter scanning.", ar: "قالب صفحة واحدة قليل التشويش ومناسب للقراءة الآلية والكلمات المفتاحية." },
    category: "ats",
    tags: ["ATS", "One page", "Dense"],
    bestFor: { en: "Corporate portals, strict ATS systems, and applications with long job descriptions.", ar: "بوابات الشركات وأنظمة ATS الصارمة والوصف الوظيفي الطويل." }
  },
  {
    id: "fresh-graduate",
    name: { en: "Fresh Graduate", ar: "خريج جديد" },
    description: { en: "A balanced early-career template that gives education, projects, and skills enough weight.", ar: "قالب لبداية المسار يعطي التعليم والمشاريع والمهارات وزنًا واضحًا." },
    category: "entry",
    tags: ["Entry", "Education", "Projects"],
    bestFor: { en: "Internships, junior roles, and first professional CVs.", ar: "التدريب، الوظائف المبتدئة، وأول سيرة مهنية." }
  },
  {
    id: "creative-profile",
    name: { en: "Creative Profile", ar: "ملف إبداعي" },
    description: { en: "A visual but disciplined profile for portfolio-driven roles without sacrificing readability.", ar: "قالب بصري منضبط للأدوار المعتمدة على البورتفوليو بدون التضحية بالوضوح." },
    category: "creative",
    tags: ["Portfolio", "Visual", "Readable"],
    bestFor: { en: "Design, marketing, content, and portfolio-led applications.", ar: "التصميم، التسويق، المحتوى، والتقديمات المعتمدة على الأعمال." }
  },
  {
    id: "product-manager",
    name: { en: "Product Manager", ar: "مدير منتج" },
    description: { en: "Impact-first layout for outcomes, roadmap ownership, cross-functional work, and metrics.", ar: "قالب يركز على الأثر والنتائج وملكية المنتج والعمل بين الفرق." },
    category: "executive",
    tags: ["Impact", "PM", "Metrics"],
    bestFor: { en: "Product managers, growth roles, founders, and strategy positions.", ar: "مدراء المنتج، أدوار النمو، المؤسسين، والمناصب الاستراتيجية." }
  },
  {
    id: "developer-focus",
    name: { en: "Developer Focus", ar: "مطور برمجيات" },
    description: { en: "Engineering-first template that highlights stack, shipped systems, repositories, and measurable impact.", ar: "قالب هندسي يبرز التقنيات والأنظمة المنجزة والمستودعات والأثر القابل للقياس." },
    category: "tech",
    tags: ["GitHub", "Systems", "Stack"],
    bestFor: { en: "Backend, full-stack, DevOps, and platform engineering roles.", ar: "Backend، Full Stack، DevOps، وأدوار هندسة المنصات." }
  }
];

export const faqItems = [
  {
    category: { en: "Product", ar: "المنتج" },
    q: { en: "Is ApplyKit AI just another resume builder?", ar: "هل ApplyKit AI مجرد منشئ سيرة ذاتية؟" },
    a: {
      en: "No. It is a job application workspace: CV, ATS review, cover letter, LinkedIn profile, and job-specific versions in one guided flow.",
      ar: "لا. هو مساحة لإدارة ملف التقديم: سيرة ذاتية، مراجعة ATS، خطاب تقديم، LinkedIn، ونسخ مخصصة لكل وظيفة ضمن مسار موجه واحد."
    }
  },
  {
    category: { en: "ATS", ar: "ATS" },
    q: { en: "How does the ATS review work?", ar: "كيف تعمل مراجعة ATS؟" },
    a: {
      en: "Paste the job description and the review checks keywords, section clarity, measurable impact, formatting risks, and role alignment. The goal is clear guidance, not a fake magic score.",
      ar: "تلصق وصف الوظيفة، ثم تفحص المراجعة الكلمات المفتاحية، وضوح الأقسام، الأثر القابل للقياس، مخاطر التنسيق، ومدى توافق السيرة مع الدور. الهدف توجيه واضح وليس رقمًا وهميًا."
    }
  },
  {
    category: { en: "Workflow", ar: "طريقة العمل" },
    q: { en: "Can I tailor my CV to every job?", ar: "هل يمكن تخصيص السيرة لكل وظيفة؟" },
    a: {
      en: "Yes. The intended workflow is job-first: paste a job, review gaps, improve the CV, then save or export a version for that application.",
      ar: "نعم. المسار الأساسي يبدأ من الوظيفة: الصق الوصف، راجع الفجوات، حسّن السيرة، ثم احفظ أو صدّر نسخة مخصصة لهذا التقديم."
    }
  },
  {
    category: { en: "AI", ar: "الذكاء الاصطناعي" },
    q: { en: "Does AI rewrite everything automatically?", ar: "هل يعيد الذكاء الاصطناعي كتابة كل شيء تلقائيًا؟" },
    a: {
      en: "The system is designed for controlled AI: it suggests stronger wording, explains the improvement, and keeps the final decision with the user.",
      ar: "النظام مبني على AI مضبوط: يقترح صياغة أقوى، يوضح سبب التحسين، ويترك القرار النهائي للمستخدم."
    }
  },
  {
    category: { en: "Templates", ar: "القوالب" },
    q: { en: "Are the templates ATS-friendly?", ar: "هل القوالب مناسبة لأنظمة ATS؟" },
    a: {
      en: "Templates prioritize readable sections, standard headings, clean spacing, and export-friendly structure. Visual templates still avoid turning the CV into a hard-to-parse poster.",
      ar: "القوالب تعطي أولوية للأقسام الواضحة، العناوين القياسية، المسافات النظيفة، وبنية مناسبة للتصدير. حتى القوالب البصرية لا تحول السيرة إلى تصميم صعب القراءة الآلية."
    }
  },
  {
    category: { en: "Arabic / English", ar: "العربية / الإنجليزية" },
    q: { en: "Does it support Arabic and English properly?", ar: "هل يدعم العربية والإنجليزية بشكل صحيح؟" },
    a: {
      en: "Yes. The interface supports English LTR and Arabic RTL, with templates and spacing prepared for both directions instead of forcing one layout on every language.",
      ar: "نعم. الواجهة تدعم الإنجليزية LTR والعربية RTL، مع قوالب ومسافات مهيأة للاتجاهين بدل فرض نفس الشكل على كل اللغات."
    }
  },
  {
    category: { en: "Export", ar: "التصدير" },
    q: { en: "Can I export the final application kit?", ar: "هل يمكن تصدير ملف التقديم النهائي؟" },
    a: {
      en: "Yes. The product supports PDF-oriented output for the CV, and the workspace keeps cover letter, LinkedIn text, and ATS notes ready to copy or export as the product grows.",
      ar: "نعم. المنتج يدعم مخرجات مهيأة لـ PDF للسيرة، ويحافظ على خطاب التقديم ونصوص LinkedIn وملاحظات ATS جاهزة للنسخ أو التصدير مع تطور المنتج."
    }
  },
  {
    category: { en: "Privacy", ar: "الخصوصية" },
    q: { en: "Is my career information private?", ar: "هل معلوماتي المهنية خاصة؟" },
    a: {
      en: "The product should keep privacy wording conservative: explain what is stored locally, what syncs to the account, and avoid production claims until the final backend policy is verified.",
      ar: "يجب أن تكون صياغة الخصوصية محافظة: توضيح ما يُحفظ محليًا، وما تتم مزامنته مع الحساب، وتجنب وعود إنتاجية قبل تثبيت سياسة الباكند النهائية."
    }
  }
];

export const landingBadge: LocalizedText = {
  en: "One smart AI interview",
  ar: "مقابلة AI ذكية واحدة"
};

export const landingProblemIntro: LocalizedText = {
  en: "The issue is not always the experience. It is often how the experience is presented.",
  ar: "المشكلة ليست في الخبرة فقط؛ المشكلة غالبًا في طريقة عرض الخبرة."
};

export const landingTrustItems: LocalizedText[] = [
  { en: "ATS-ready", ar: "جاهز لـ ATS" },
  { en: "Arabic / English", ar: "عربي / إنجليزي" },
  { en: "CV + LinkedIn", ar: "CV + LinkedIn" },
  { en: "Guided interview", ar: "مقابلة موجهة" }
];

export const landingProblemCards: Array<{ title: LocalizedText; body: LocalizedText }> = [
  { title: { en: "Weak wording", ar: "صياغة ضعيفة" }, body: { en: "Generic wording that hides real impact.", ar: "وصف عام لا يوضح الأثر الحقيقي." } },
  { title: { en: "Missing keywords", ar: "كلمات مفتاحية مفقودة" }, body: { en: "The resume does not mirror the target role.", ar: "السيرة لا تتحدث بلغة الوظيفة." } },
  { title: { en: "Poor structure", ar: "بنية غير مناسبة" }, body: { en: "Sections are unclear and hard to scan.", ar: "أقسام غير واضحة وصعبة القراءة." } },
  { title: { en: "Cover letter from scratch", ar: "خطاب تقديم من الصفر" }, body: { en: "Every application starts from zero again.", ar: "كل تقديم يبدأ من نقطة الصفر." } }
];

export const landingFeatures: Array<{ title: LocalizedText; body: LocalizedText }> = [
  { title: { en: "AI Interview", ar: "مقابلة AI" }, body: { en: "Smart questions turn experience into clear content.", ar: "أسئلة ذكية تحول الخبرة إلى محتوى واضح." } },
  { title: { en: "Live Resume Builder", ar: "منشئ سيرة مباشر" }, body: { en: "See the resume improve while you answer.", ar: "شاهد السيرة تتحسن أثناء الإجابة." } },
  { title: { en: "LinkedIn Assistant", ar: "مساعد LinkedIn" }, body: { en: "Stronger headline and about section.", ar: "عنوان وملخص أقوى لملفك المهني." } },
  { title: { en: "Cover Letter", ar: "خطاب تقديم" }, body: { en: "A role-aware draft for the target company.", ar: "مسودة مخصصة للدور والشركة." } },
  { title: { en: "ATS Review", ar: "مراجعة ATS" }, body: { en: "Score, missing keywords, and clear recommendations.", ar: "درجة، كلمات ناقصة، وتوصيات واضحة." } },
  { title: { en: "Spell & Grammar Review", ar: "تدقيق لغوي" }, body: { en: "Catch common issues and generic phrasing.", ar: "التقاط أخطاء شائعة وصياغات عامة." } }
];

export const landingSteps: Array<{ title: LocalizedText; body: LocalizedText }> = [
  { title: { en: "Answer smart questions", ar: "أجب على أسئلة ذكية" }, body: { en: "You do not need to write a professional CV from zero.", ar: "لا تحتاج أن تعرف كيف تكتب CV احترافي من الصفر." } },
  { title: { en: "Review live improvements", ar: "راجع التحسينات مباشرة" }, body: { en: "Every section appears with practical recommendations.", ar: "كل قسم يظهر أمامك مع توصيات قابلة للتطبيق." } },
  { title: { en: "Export your application kit", ar: "صدّر حزمة التقديم" }, body: { en: "Resume, LinkedIn, cover letter, and ATS review in one place.", ar: "السيرة، LinkedIn، خطاب التقديم، ومراجعة ATS في مكان واحد." } }
];

export const landingFinalCtaBody: LocalizedText = {
  en: "Start with a short interview, then review your resume, LinkedIn, cover letter, and ATS score from one workspace.",
  ar: "ابدأ بمقابلة قصيرة، ثم راجع السيرة وLinkedIn وخطاب التقديم وATS من مساحة واحدة."
};

export const landingOutcomeMetrics: Array<{ value: LocalizedText; label: LocalizedText; body: LocalizedText }> = [
  {
    value: { en: "3 steps", ar: "3 خطوات" },
    label: { en: "From job post to application kit", ar: "من وصف الوظيفة إلى ملف تقديم" },
    body: { en: "Paste the role, see the gaps, export a focused version.", ar: "الصق الوظيفة، شاهد الفجوات، وصدّر نسخة مركزة." }
  },
  {
    value: { en: "ATS clarity", ar: "وضوح ATS" },
    label: { en: "Score with reasons", ar: "نتيجة مع أسباب" },
    body: { en: "Keywords, structure, impact, and formatting are explained separately.", ar: "الكلمات، البنية، الأثر، والتنسيق تُشرح بشكل منفصل." }
  },
  {
    value: { en: "RTL/LTR", ar: "RTL/LTR" },
    label: { en: "Built for two directions", ar: "مصمم لاتجاهين" },
    body: { en: "Arabic and English layouts stay clean without duplicated UI.", ar: "العربية والإنجليزية تبقيان نظيفتين بدون تكرار واجهات." }
  }
];

export const landingWorkflowCards: Array<{ eyebrow: LocalizedText; title: LocalizedText; body: LocalizedText }> = [
  {
    eyebrow: { en: "Input", ar: "الإدخال" },
    title: { en: "Paste the job first", ar: "ابدأ بوصف الوظيفة" },
    body: { en: "The target role becomes the source of truth for keywords, tone, and priorities.", ar: "الدور المستهدف يصبح مصدر القرار للكلمات المفتاحية والنبرة والأولويات." }
  },
  {
    eyebrow: { en: "Review", ar: "المراجعة" },
    title: { en: "See what is weak", ar: "شاهد نقاط الضعف" },
    body: { en: "Missing skills, vague bullets, weak metrics, and ATS risks are surfaced before export.", ar: "تظهر المهارات الناقصة، الجمل العامة، ضعف الأرقام، ومخاطر ATS قبل التصدير." }
  },
  {
    eyebrow: { en: "Improve", ar: "التحسين" },
    title: { en: "Accept better wording", ar: "اعتمد صياغة أقوى" },
    body: { en: "AI suggests stronger versions, but the user keeps control over the final application.", ar: "AI يقترح نسخًا أقوى، لكن المستخدم يبقى صاحب القرار النهائي." }
  },
  {
    eyebrow: { en: "Export", ar: "التصدير" },
    title: { en: "Send a complete kit", ar: "صدّر حزمة كاملة" },
    body: { en: "CV, cover letter, LinkedIn copy, and ATS notes stay connected to the same job.", ar: "السيرة، خطاب التقديم، نصوص LinkedIn، وملاحظات ATS تبقى مرتبطة بنفس الوظيفة." }
  }
];

export const landingComparisonRows: Array<{ weak: LocalizedText; strong: LocalizedText }> = [
  {
    weak: { en: "Generic AI resume text", ar: "نص AI عام للسيرة" },
    strong: { en: "Job-aware improvements with visible reasons", ar: "تحسينات مرتبطة بالوظيفة مع أسباب واضحة" }
  },
  {
    weak: { en: "One static score", ar: "رقم ثابت واحد" },
    strong: { en: "ATS breakdown: keywords, skills, structure, impact", ar: "تفصيل ATS: كلمات، مهارات، بنية، أثر" }
  },
  {
    weak: { en: "Pretty template only", ar: "قالب جميل فقط" },
    strong: { en: "Readable, export-ready, ATS-conscious layout", ar: "تصميم واضح، جاهز للتصدير، ومدروس لـ ATS" }
  }
];

export const faqPageHighlights: Array<{ title: LocalizedText; body: LocalizedText }> = [
  { title: { en: "Real ATS expectations", ar: "توقعات ATS واقعية" }, body: { en: "Clear guidance without pretending one score guarantees interviews.", ar: "توجيه واضح بدون ادعاء أن رقمًا واحدًا يضمن المقابلات." } },
  { title: { en: "Workflow-first answers", ar: "إجابات مبنية على المسار" }, body: { en: "Explains how CV, cover letter, LinkedIn, and job matching connect.", ar: "توضح كيف ترتبط السيرة وخطاب التقديم وLinkedIn ومطابقة الوظيفة." } },
  { title: { en: "Bilingual clarity", ar: "وضوح ثنائي اللغة" }, body: { en: "Arabic and English users see the same product promise with proper direction.", ar: "مستخدم العربية والإنجليزية يرى نفس وعد المنتج باتجاه صحيح." } }
];

export const productMockupCopy = {
  title: { en: "AI Studio", ar: "استوديو AI" },
  match: { en: "78% match", ar: "مطابقة 78%" },
  interview: { en: "AI Interview", ar: "مقابلة الذكاء الاصطناعي" },
  completed: { en: "5 of 8 completed", ar: "٥ من ٨ مكتملة" },
  questions: [
    { en: "Target role", ar: "الدور المستهدف" },
    { en: "Top skills", ar: "المهارات" },
    { en: "Job description", ar: "الوصف الوظيفي" },
    { en: "Measured achievements", ar: "الإنجازات بالأرقام" }
  ],
  jobHint: { en: "Paste the role description to extract keywords...", ar: "الصق وصف الوظيفة لاستخراج الكلمات المفتاحية..." },
  atsReady: { en: "ATS-ready", ar: "جاهز لـ ATS" },
  insight: { en: "AI insight: Add 2–3 measurable results from your latest role.", ar: "اقتراح AI: أضف ٢–٣ نتائج رقمية من آخر دور." }
};

export const templateTips = {
  title: { en: "Template tips", ar: "نصائح القوالب" },
  items: [
    { en: "Choose ATS templates for corporate roles because they reduce unnecessary visual noise.", ar: "اختر قوالب ATS للأدوار المؤسسية لأنها تقلل العناصر البصرية غير الضرورية." },
    { en: "Choose Modern Tech when your technical projects and stack are the strongest proof.", ar: "اختر Modern Tech إذا كانت خبرتك التقنية ومشاريعك هي نقطة القوة الأساسية." },
    { en: "Use Arabic Professional for Arabic or local applications that need clean RTL layout.", ar: "استخدم Arabic Professional للتقديمات العربية أو المحلية التي تحتاج ترتيب RTL مضبوط." }
  ]
};

export const resultsCopy = {
  badge: { en: "Social proof", ar: "إثبات اجتماعي" },
  ctaBody: { en: "Open the studio or pick a suitable template first.", ar: "ابدأ من الاستوديو أو اختر قالبًا مناسبًا أولًا." },
  stats: [
    { value: "120+", label: { en: "CVs improved", ar: "سيرة محسّنة" } },
    { value: "41", label: { en: "interview invitations", ar: "دعوة مقابلة" } },
    { value: "18", label: { en: "confirmed job offers", ar: "عرض عمل مؤكد" } },
    { value: "92/100", label: { en: "avg. ATS structure score", ar: "متوسط بنية ATS" } }
  ],
  before: [
    { en: "Generic summary", ar: "ملخص عام" },
    { en: "Missing keywords", ar: "كلمات مفتاحية ناقصة" },
    { en: "Weak structure", ar: "بنية ضعيفة" },
    { en: "No cover letter", ar: "لا يوجد خطاب تقديم" }
  ],
  after: [
    { en: "Clear professional summary", ar: "ملخص مهني واضح" },
    { en: "Job-aligned keywords", ar: "كلمات مرتبطة بالوظيفة" },
    { en: "ATS-friendly structure", ar: "بنية مناسبة لـ ATS" },
    { en: "LinkedIn + Cover Letter ready", ar: "LinkedIn + خطاب جاهز" }
  ],
  testimonials: [
    { name: "Maya R.", role: "Frontend Engineer", quote: { en: "It helped me present my technical experience more clearly.", ar: "ساعدني أرتب خبرتي التقنية بشكل أوضح." }, result: { en: "Got interviews", ar: "مقابلات أكثر" } },
    { name: "Omar K.", role: "Product Manager", quote: { en: "The job-description alignment was the most useful part.", ar: "المقارنة مع وصف الوظيفة كانت مفيدة جدًا." }, result: { en: "Improved match", ar: "تطابق أعلى" } },
    { name: "Lina A.", role: "Data Analyst", quote: { en: "My LinkedIn profile became stronger and less generic.", ar: "صار ملف LinkedIn أقوى وأقل عمومية." }, result: { en: "Better LinkedIn", ar: "LinkedIn أفضل" } },
    { name: "Sam T.", role: "Backend Developer", quote: { en: "It pushed me to add stronger impact and numbers.", ar: "أضاف تركيزًا واضحًا على الأثر والأرقام." }, result: { en: "Better ATS", ar: "ATS أفضل" } }
  ]
};

export const legalCopy = {
  privacy: {
    eyebrow: { en: "Privacy guide", ar: "دليل الخصوصية" },
    title: { en: "Privacy", ar: "الخصوصية" },
    paragraphs: [
      { en: "This starter supports browser-local drafts and optional account-based database persistence when DATABASE_URL is configured.", ar: "النسخة الحالية تدعم الحفظ المحلي داخل المتصفح، وتدعم الحفظ داخل الحساب عند إعداد DATABASE_URL." },
      { en: "Before production launch, review the privacy policy, strengthen access controls, and add user-facing data deletion flows.", ar: "قبل الإطلاق الإنتاجي، راجع سياسة الخصوصية، قوّي صلاحيات الوصول، وأضف مسارات حذف بيانات واضحة للمستخدم." }
    ]
  },
  terms: {
    eyebrow: { en: "Usage guide", ar: "دليل الاستخدام" },
    title: { en: "Terms", ar: "الشروط" },
    paragraphs: [
      { en: "ApplyKit AI helps improve presentation and job alignment, but it does not guarantee interviews or job offers.", ar: "ApplyKit AI يساعد على تحسين عرض الخبرة وملاءمة الملف مع الوظيفة، لكنه لا يضمن الحصول على وظيفة أو مقابلة." },
      { en: "Users should review every generated output before using it in an official application.", ar: "يجب على المستخدم مراجعة كل مخرج قبل استخدامه في تقديم رسمي." }
    ]
  }
};

export const studioCopy = {
  improveCurrentSection: { en: "Improve this section", ar: "حسّن هذا القسم" },
  generating: { en: "Generating...", ar: "جاري التوليد..." },
  assistantName: { en: "AI", ar: "AI" },
  userName: { en: "You", ar: "أنت" },
  savedDraft: { en: "Draft saved locally.", ar: "تم حفظ المسودة محليًا." },
  versions: {
    defaultName: { en: "Main resume", ar: "السيرة الأساسية" },
    duplicateSuffix: { en: "copy", ar: "نسخة" },
    managerTitle: { en: "Application kit versions", ar: "نسخ ملف التقديم" },
    managerDescription: { en: "Create a focused resume, cover letter, and LinkedIn angle for each target job.", ar: "أنشئ نسخة مركزة من السيرة وخطاب التقديم وLinkedIn لكل وظيفة مستهدفة." },
    selectVersion: { en: "Active version", ar: "النسخة النشطة" },
    versionName: { en: "Version name", ar: "اسم النسخة" },
    targetCompany: { en: "Target company", ar: "الشركة المستهدفة" },
    targetJobUrl: { en: "Target job URL", ar: "رابط الوظيفة" },
    privateNotes: { en: "Private notes", ar: "ملاحظات خاصة" },
    applicationStatus: { en: "Application status", ar: "حالة التقديم" },
    jobSource: { en: "Job source", ar: "مصدر الوظيفة" },
    appliedDate: { en: "Applied date", ar: "تاريخ التقديم" },
    interviewDate: { en: "Interview date", ar: "تاريخ المقابلة" },
    followUpDate: { en: "Follow-up date", ar: "تاريخ المتابعة" },
    recruiterName: { en: "Recruiter name", ar: "اسم مسؤول التوظيف" },
    recruiterEmail: { en: "Recruiter email", ar: "بريد مسؤول التوظيف" },
    nextAction: { en: "Next action", ar: "الإجراء التالي" },
    newVersion: { en: "New version", ar: "نسخة جديدة" },
    duplicateVersion: { en: "Duplicate", ar: "تكرار" },
    deleteVersion: { en: "Delete", ar: "حذف" },
    saved: { en: "All versions saved locally.", ar: "تم حفظ كل النسخ محليًا." },
    saveToAccount: { en: "Save to account", ar: "حفظ في الحساب" },
    savedToAccount: { en: "Synced to your account.", ar: "تمت المزامنة مع حسابك." },
    savedLocallySyncFailed: { en: "Saved locally. Account sync failed.", ar: "تم الحفظ محليًا. فشلت مزامنة الحساب." },
    localOnly: { en: "Local only", ar: "حفظ محلي فقط" },
    syncing: { en: "Syncing...", ar: "جاري المزامنة..." },
    exported: { en: "Application kit exported as a text file.", ar: "تم تصدير حزمة التقديم كملف نصي." },
    exportKit: { en: "Export kit", ar: "تصدير الحزمة" },
    optimizedSuffix: { en: "optimized", ar: "محسّنة" },
    optimizedCreated: { en: "Optimized job-specific version created.", ar: "تم إنشاء نسخة محسّنة مخصصة للوظيفة." },
    deleteBlocked: { en: "Keep at least one version.", ar: "يجب إبقاء نسخة واحدة على الأقل." },
    companyPlaceholder: { en: "e.g., Stripe", ar: "مثلاً: شركة تقنية" },
    jobUrlPlaceholder: { en: "https://company.com/jobs/...", ar: "https://company.com/jobs/..." },
    notesPlaceholder: { en: "Why this role matters, salary range, recruiter notes...", ar: "سبب أهمية الوظيفة، الراتب المتوقع، ملاحظات مسؤول التوظيف..." },
    jobSourcePlaceholder: { en: "LinkedIn, Indeed, company site...", ar: "LinkedIn، موقع الشركة، منصة توظيف..." },
    recruiterNamePlaceholder: { en: "Recruiter or hiring manager", ar: "اسم مسؤول التوظيف أو المدير" },
    recruiterEmailPlaceholder: { en: "recruiter@company.com", ar: "recruiter@company.com" },
    nextActionPlaceholder: { en: "Send follow-up, prepare portfolio, confirm interview...", ar: "إرسال متابعة، تجهيز أعمال، تأكيد مقابلة..." },
    trackingTitle: { en: "Application tracking", ar: "متابعة التقديم" },
    trackingDescription: { en: "Keep the next action, recruiter details, and dates next to the resume version.", ar: "احتفظ بالإجراء التالي وبيانات مسؤول التوظيف والتواريخ بجانب نسخة السيرة." }
  },
  assistantGreeting: {
    en: "Start with any field, then ask ApplyKit AI to improve the selected section. The live preview updates as you edit.",
    ar: "ابدأ بأي حقل، ثم اطلب من ApplyKit AI تحسين القسم المحدد. المعاينة تتحدث أثناء التعديل."
  },
  suggestions: [
    { en: "Make it more ATS-friendly", ar: "اجعلها أكثر ملاءمة لـ ATS" },
    { en: "Make it more concise", ar: "اجعلها أكثر إيجازًا" },
    { en: "Add measurable impact", ar: "أضف تأثيرًا قابلًا للقياس" },
    { en: "Translate to Arabic", ar: "ترجمها للعربية" }
  ],
  templates: {
    selectedTemplate: { en: "Resume template", ar: "قالب السيرة" }
  },
  pdf: {
    resume: { en: "Resume PDF", ar: "PDF السيرة" },
    cover: { en: "Cover PDF", ar: "PDF الخطاب" },
    kitPdf: { en: "Kit PDF", ar: "PDF الحزمة" },
    template: { en: "PDF template", ar: "قالب PDF" },
    templateHint: { en: "Export uses the selected template style.", ar: "التصدير يستخدم شكل القالب المختار." }
  },
  resume: {
    contact: { en: "Contact", ar: "التواصل" },
    skills: { en: "Skills", ar: "المهارات" },
    summary: { en: "Professional Summary", ar: "الملخص المهني" },
    experience: { en: "Experience", ar: "الخبرة العملية" },
    projects: { en: "Projects", ar: "المشاريع" },
    education: { en: "Education", ar: "التعليم" },
    atsReady: { en: "ATS-ready", ar: "جاهز لـ ATS" },
    currentCompany: { en: "TechCorp Inc.", ar: "شركة تيك كورب" },
    previousTitle: { en: "Software Engineer", ar: "مهندس برمجيات" },
    previousCompany: { en: "StartupXYZ", ar: "StartupXYZ" },
    bullets: [
      { en: "Led development of TaskFlow, a project management SaaS serving 10,000+ users.", ar: "قاد تطوير منصة SaaS لإدارة المشاريع تخدم أكثر من 10,000 مستخدم." },
      { en: "Improved API performance by 40% through caching and query optimization.", ar: "حسّن أداء API بنسبة 40% باستخدام caching وتحسين الاستعلامات." },
      { en: "Mentored 3 junior engineers and established code quality standards.", ar: "أشرف على 3 مهندسين مبتدئين ووضع معايير جودة للكود." }
    ],
    previousBullets: [
      { en: "Built deployment automation that reduced release time by 60%.", ar: "بنى أداة أتمتة قللت وقت النشر بنسبة 60%." },
      { en: "Developed a React component library used across 8 products.", ar: "طوّر مكتبة مكونات React مستخدمة في 8 منتجات." }
    ]
  },
  linkedin: {
    headline: { en: "Headline", ar: "العنوان" },
    about: { en: "About", ar: "نبذة" },
    aiSuggestions: { en: "AI Suggestions", ar: "اقتراحات AI" },
    suggestionOne: { en: "Add target role keywords for better visibility.", ar: "أضف كلمات الدور المستهدف لزيادة الظهور." },
    suggestionTwo: { en: "Add a light call-to-action.", ar: "أضف دعوة بسيطة للتواصل." },
    headlineSuffix: { en: "Building scalable SaaS products", ar: "بناء منتجات SaaS قابلة للتوسع" }
  },
  cover: {
    companyName: { en: "Company Name", ar: "اسم الشركة" },
    companyPlaceholder: { en: "e.g., Acme Corp", ar: "مثلاً: شركة أكمي" },
    role: { en: "Role", ar: "الدور" },
    greeting: { en: "Dear Hiring Manager,", ar: "عزيزي مدير التوظيف،" },
    closing: { en: "Best regards,", ar: "أطيب التحيات،" }
  },
  ats: {
    structureChecklist: { en: "Structure Checklist", ar: "قائمة التحقق من البنية" },
    missingKeywords: { en: "Missing Keywords", ar: "الكلمات المفتاحية المفقودة" },
    noCriticalGaps: { en: "No critical keyword gaps", ar: "لا توجد كلمات أساسية مفقودة" },
    writingSignals: { en: "Spell & Grammar Signals", ar: "التدقيق اللغوي" },
    noIssues: { en: "No obvious issues", ar: "لا توجد مشاكل واضحة" },
    recommendations: { en: "Improvement Recommendations", ar: "توصيات التحسين" },
    scoreHint: { en: "Strong structure", ar: "بنية قوية" },
    matchHint: { en: "Good alignment", ar: "توافق جيد" },
    missingHint: { en: "Needs attention", ar: "تحتاج انتباه" },
    scoreBreakdown: { en: "Score Breakdown", ar: "تفصيل الدرجة" },
    recruiterReadiness: { en: "Recruiter readiness", ar: "جاهزية مسؤول التوظيف" },
    recruiterReadinessHint: { en: "A practical scan inspired by mature resume tools: proof, scanability, formatting risk, and keyword context.", ar: "فحص عملي مستوحى من أدوات السيرة الناضجة: الدليل، سهولة القراءة، مخاطر التنسيق، وسياق الكلمات." },
    evidenceScore: { en: "Evidence", ar: "الدليل" },
    formattingScore: { en: "Formatting", ar: "التنسيق" },
    recruiterScanScore: { en: "Recruiter scan", ar: "قراءة التوظيف" },
    keywordContextScore: { en: "Keyword context", ar: "سياق الكلمات" },
    riskSignals: { en: "Risk signals", ar: "إشارات الخطر" },
    structure: { en: "Structure", ar: "البنية" },
    keywordCoverage: { en: "Keyword coverage", ar: "تغطية الكلمات" },
    measurableImpact: { en: "Measurable impact", ar: "الأثر القابل للقياس" },
    contactQuality: { en: "Contact quality", ar: "جودة بيانات التواصل" },
    jobKeywordMap: { en: "Job Keyword Map", ar: "خريطة كلمات الوظيفة" },
    keywordMapHint: { en: "Keywords are extracted from the target job description and compared with the current resume content.", ar: "يتم استخراج الكلمات من الوصف الوظيفي ومقارنتها بمحتوى السيرة الحالية." },
    weakBullets: { en: "Weak Bullet Detector", ar: "كاشف النقاط الضعيفة" },
    noWeakBullets: { en: "No weak bullets detected", ar: "لا توجد نقاط ضعيفة واضحة" },
    rewriteExample: { en: "Stronger rewrite pattern", ar: "نمط صياغة أقوى" },
    beforeAfter: { en: "Before / After Suggestions", ar: "اقتراحات قبل / بعد" },
    before: { en: "Before", ar: "قبل" },
    after: { en: "After", ar: "بعد" },
    aiJobMatchTitle: { en: "AI Job Match Analysis", ar: "تحليل AI لمطابقة الوظيفة" },
    aiJobMatchDescription: { en: "Analyze the job description beyond keywords: requirements, gaps, bullets, and a tailored summary.", ar: "حلّل الوصف الوظيفي بعمق أكبر من الكلمات: المتطلبات، الفجوات، النقاط المقترحة، والملخص المحسّن." },
    runAiJobMatch: { en: "Analyze job match", ar: "حلّل مطابقة الوظيفة" },
    analyzingJob: { en: "Analyzing job description...", ar: "جاري تحليل الوصف الوظيفي..." },
    matchSummary: { en: "Match summary", ar: "ملخص المطابقة" },
    mustHave: { en: "Must-have requirements", ar: "متطلبات أساسية" },
    niceToHave: { en: "Nice-to-have signals", ar: "متطلبات إضافية" },
    gaps: { en: "Priority gaps", ar: "الفجوات المهمة" },
    noGaps: { en: "No priority gaps detected", ar: "لا توجد فجوات مهمة واضحة" },
    suggestedBullets: { en: "Suggested resume bullets", ar: "نقاط مقترحة للسيرة" },
    tailoredSummary: { en: "Tailored summary", ar: "ملخص محسّن" },
    createOptimizedVersion: { en: "Create optimized version", ar: "إنشاء نسخة محسّنة" },
    evidence: { en: "Evidence", ar: "الدليل" },
    checklist: [
      { en: "Contact information", ar: "معلومات التواصل" },
      { en: "Professional summary", ar: "ملخص مهني" },
      { en: "Experience with metrics", ar: "خبرة مع أرقام" },
      { en: "Skills section", ar: "قسم المهارات" },
      { en: "Education", ar: "التعليم" },
      { en: "Job keywords", ar: "كلمات الوظيفة" }
    ],
    recommendationsList: [
      { en: "Add 2–3 more measurable achievements from your recent role.", ar: "أضف ٢–٣ إنجازات قابلة للقياس من آخر دور." },
      { en: "Add missing keywords inside natural context.", ar: "أدخل الكلمات المفقودة داخل سياق طبيعي." },
      { en: "Reduce generic phrases and add clear outcomes.", ar: "قلل العبارات العامة وزد نتائج واضحة." }
    ]
  },
  kit: {
    title: { en: "Application Kit", ar: "حزمة التقديم" },
    subtitle: { en: "A per-job package with resume readiness, LinkedIn angle, cover letter, and next actions.", ar: "حزمة لكل وظيفة تشمل جاهزية السيرة، زاوية LinkedIn، خطاب التقديم، والخطوات التالية." },
    target: { en: "Target", ar: "الهدف" },
    resumeReadiness: { en: "Resume readiness", ar: "جاهزية السيرة" },
    linkedinAngle: { en: "LinkedIn angle", ar: "زاوية LinkedIn" },
    coverLetter: { en: "Cover letter", ar: "خطاب التقديم" },
    nextActions: { en: "Next actions", ar: "الخطوات التالية" },
    noCompany: { en: "Target company not set", ar: "لم يتم تحديد الشركة" },
    noJobUrl: { en: "Job URL not added", ar: "لم يتم إضافة رابط الوظيفة" },
    atsLabel: { en: "ATS", ar: "ATS" },
    jobMatchLabel: { en: "Job match", ar: "تطابق الوظيفة" },
    missingLabel: { en: "Missing", ar: "مفقودة" },
    actions: [
      { en: "Review missing keywords before exporting.", ar: "راجع الكلمات المفتاحية المفقودة قبل التصدير." },
      { en: "Print the Resume tab for the clean PDF version.", ar: "اطبع تبويب السيرة للحصول على نسخة PDF نظيفة." },
      { en: "Use the Cover Letter tab for the company-specific message.", ar: "استخدم تبويب خطاب التقديم للرسالة المخصصة للشركة." },
      { en: "Save this version before creating another job-specific copy.", ar: "احفظ هذه النسخة قبل إنشاء نسخة مخصصة لوظيفة أخرى." }
    ]
  }
};

export const pricingPageCopy = {
  eyebrow: { en: "Built for real applications", ar: "مصمم للتقديم الحقيقي" },
  intro: { en: "Keep the offer simple: a useful free workspace, a focused Pro tier, and a team option when you add accounts later.", ar: "اجعل العرض بسيطًا: مساحة مجانية مفيدة، خطة Pro مركزة، وخيار فريق عند إضافة الحسابات لاحقًا." },
  customerPriorities: [
    { en: "Resume versions per target job", ar: "نسخ سيرة لكل وظيفة" },
    { en: "ATS and job-description matching", ar: "مطابقة ATS ووصف الوظيفة" },
    { en: "Cover letter and LinkedIn output", ar: "خطاب تقديم ومخرجات LinkedIn" },
    { en: "Clean PDF-ready export", ar: "تصدير PDF نظيف" }
  ],
  faqs: [
    { q: { en: "Can users start without paying?", ar: "هل يمكن البدء بدون دفع؟" }, a: { en: "Yes. For launch, keep the product free enough to create habit and collect feedback before introducing paid limits.", ar: "نعم. في مرحلة الإطلاق اجعل المنتج مجانيًا بما يكفي لبناء عادة استخدام وجمع ملاحظات قبل تفعيل الحدود المدفوعة." } },
    { q: { en: "When should Pro be offered?", ar: "متى تظهر قيمة Pro؟" }, a: { en: "When users need multiple versions, better job matching, and repeat exports for several applications.", ar: "عندما يحتاج المستخدم نسخًا متعددة، مطابقة أقوى، وتصديرًا متكررًا لعدة وظائف." } },
    { q: { en: "Should the product guarantee hiring?", ar: "هل يجب ضمان التوظيف؟" }, a: { en: "No. Promise stronger presentation and better alignment, not guaranteed interviews or offers.", ar: "لا. اضمن تحسين العرض والملاءمة، وليس مقابلات أو عروض عمل مؤكدة." } }
  ]
};

export const pricingPlans = [
  {
    id: "free",
    name: { en: "Free", ar: "مجاني" },
    price: "$0",
    description: { en: "Free public beta while the product earns traction.", ar: "نسخة مجانية عامة أثناء بناء الشهرة والتجربة." },
    ctaKey: "startFree",
    highlighted: false,
    features: [
      { en: "Generous free beta access", ar: "وصول مجاني واسع في مرحلة الإطلاق" },
      { en: "AI interview workspace", ar: "مساحة مقابلة AI" },
      { en: "Basic ATS review", ar: "مراجعة ATS أساسية" },
      { en: "Resume, cover letter, and kit export", ar: "تصدير السيرة والخطاب والحزمة" }
    ]
  },
  {
    id: "pro",
    name: { en: "Pro", ar: "Pro" },
    price: "$9",
    description: { en: "For applying to multiple roles with stronger matching.", ar: "للتقديم على عدة وظائف مع مطابقة أقوى." },
    ctaKey: "choosePro",
    highlighted: true,
    features: [
      { en: "Unlimited resume versions", ar: "نسخ غير محدودة للسيرة" },
      { en: "Per-job application kits", ar: "حزمة لكل وظيفة" },
      { en: "Keyword and weak-bullet insights", ar: "تحليل الكلمات والنقاط الضعيفة" },
      { en: "LinkedIn and cover letter variants", ar: "نسخ LinkedIn وخطاب تقديم" }
    ]
  },
  {
    id: "team",
    name: { en: "Career Team", ar: "فريق مهني" },
    price: "$29",
    description: { en: "For coaches, bootcamps, or small career teams later.", ar: "للمدربين أو المعسكرات أو فرق التوظيف لاحقًا." },
    ctaKey: "contactSales",
    highlighted: false,
    features: [
      { en: "Shared review workflow", ar: "سير مراجعة مشترك" },
      { en: "Candidate progress overview", ar: "نظرة على تقدم المرشحين" },
      { en: "Team templates", ar: "قوالب للفريق" },
      { en: "Database-backed accounts", ar: "حسابات مدعومة بقاعدة البيانات" }
    ]
  }
];
