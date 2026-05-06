# ApplyKit AI — Next.js 16 Resume Builder

ApplyKit AI is a bilingual AI-powered job application workspace built with **Next.js App Router**, **next-intl**, **Tailwind CSS 4**, and shadcn-compatible UI structure.

The product helps users create a stronger:

- CV / Resume
- LinkedIn headline and about section
- Cover Letter
- ATS review and job-description match
- Guided AI interview experience

## Tech stack

- Next.js `16.2.4`
- React `19`
- TypeScript
- App Router
- next-intl with `/en` and `/ar` routes
- Tailwind CSS 4 design tokens
- shadcn-compatible `components.json`
- Gemini API route with local fallback

## Main routes

| Route                             | Purpose                           |
| --------------------------------- | --------------------------------- |
| `/en` / `/ar`                     | Landing page                      |
| `/en/studio` / `/ar/studio`       | AI CV workspace                   |
| `/en/templates` / `/ar/templates` | Resume templates                  |
| `/en/dashboard` / `/ar/dashboard` | Saved application dashboard       |
| `/en/auth` / `/ar/auth`           | Account sign in / registration    |
| `/en/results` / `/ar/results`     | Customer results and testimonials |
| `/en/faq` / `/ar/faq`             | FAQ                               |
| `/en/privacy` / `/ar/privacy`     | Privacy page                      |
| `/en/terms` / `/ar/terms`         | Terms page                        |

## AI setup

The app works without an API key through a local fallback assistant. To enable Gemini:

```bash
cp .env.example .env.local
```

Then add:

```env
GEMINI_API_KEY="your_google_ai_studio_key"
GEMINI_MODEL="gemini-2.5-flash-lite"
```

The API route is located at:

```txt
src/app/api/ai/chat/route.ts
```

## Run locally

```bash
pnpm install
pnpm dev
```

Open:

```txt
http://localhost:3000/en
http://localhost:3000/ar
```

## Build

```bash
pnpm build
```

## Notes

- Page documentation is kept in code comments; user-facing helper copy stays product-focused.
- Code comments are written in English.
- Arabic uses RTL layout and Tajawal font.
- English uses LTR layout and Inter font.
- Draft saving uses browser `localStorage` by default and syncs to PostgreSQL when the user is signed in and `DATABASE_URL` is configured.
- Export PDF uses the browser print flow for a clean first production-ready starter.

## Phase 2 product improvements

This version adds a stronger ATS and job-matching layer inside the AI Studio:

- Resume score breakdown: structure, keyword coverage, measurable impact, and contact quality.
- Job keyword extraction from the pasted target job description.
- Missing keyword map with present/missing indicators.
- Weak bullet detector for generic or non-measurable achievements.
- Rewrite pattern example to guide users toward stronger resume bullets.

Recommended validation after changes:

```bash
pnpm typecheck
pnpm build
```

## Phase 3A — Resume Versions & Per-job Application Kits

This phase turns the studio into a small application workspace instead of a single draft editor.

Added:

- Multiple resume versions stored locally in the browser.
- Active version switcher.
- New / duplicate / delete version actions.
- Per-job metadata: target company, job URL, and private notes.
- Cover letter preview that adapts to the target company.
- LinkedIn headline/about variants.
- Before / After ATS suggestions.
- Studio container width aligned with the main navbar (`max-w-7xl`).
- App favicon/icon.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 3B — Pricing & Export-ready Kit Output

This phase completes the commercial MVP layer around Phase 3A.

Added:

- Pricing page at `/en/pricing` and `/ar/pricing`.
- Pricing link in the navbar, footer, and sitemap.
- New Studio output tab: `Kit` / `الحزمة`.
- Export-ready application kit summary for the active job version.
- Cleaner print behavior that focuses the browser PDF export on the active `.print-area`.
- Removed the unused `PageDoc` UI component to keep page documentation inside code comments only.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 4A — Export UX & Studio Tabs Polish

This phase improves the Studio workspace without changing the visual identity heavily.

Added:

- Stable, scrollable Studio output tabs so Arabic and English labels do not stack or overlap.
- Accessible tab semantics (`role="tablist"`, `role="tab"`, `aria-selected`).
- One-click text export for the full per-job application kit.
- Shared cover-letter generation logic between the Cover Letter tab and exported kit.
- Local export status feedback after generating the application kit file.
- Removed leftover unused PageDoc component from the UI layer.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 4B — AI Job Matching & Scrollbar Polish

This phase deepens the ATS/job-matching experience and improves site-wide scrolling polish.

Added:

- New `/api/ai/job-match` route for structured AI job-description analysis.
- Gemini-powered deep match analysis when `GEMINI_API_KEY` is available.
- Local deterministic fallback when no AI key is configured.
- Must-have and nice-to-have requirement extraction.
- Priority gaps with concrete recommendations.
- Suggested resume bullets aligned with the target role.
- Tailored professional summary generation.
- “Create optimized version” action that creates a new job-specific resume version using the tailored summary and suggested bullets.
- Site-wide custom scrollbar styling for a cleaner product feel.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 4C — Studio UX Polish & Real Template Foundation

- Moved Studio output tabs into a dedicated row to avoid stacked labels and horizontal scrollbar friction.
- Simplified global scrollbars so the UI feels lighter in both light and dark mode.
- Added selectable resume templates that can be previewed on the Templates page.
- Persisted the selected template in localStorage and connected it to the Studio resume preview.
- Added a template selector inside the Application Kit version manager.
- Introduced reusable resume template rendering through `ResumeTemplatePreview`.

## Phase 5A — Local Application Dashboard

This phase adds the first account-ready product layer without introducing Auth or a database yet.

Added:

- New `/en/dashboard` and `/ar/dashboard` pages for saved application kits.
- Dashboard link in the navbar, footer, and sitemap.
- Local resume-version overview with version count, average ATS score, and best job match.
- Per-version cards showing target role, target company, selected template, ATS score, missing keywords, and last updated date.
- “Continue editing” action that opens the selected version directly in Studio.
- “Export kit” action from the dashboard using the same application-kit export logic as Studio.
- Active resume-version persistence through `applykit-active-resume-version` so Dashboard and Studio stay connected.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 5B — Auth & Database Persistence

This phase adds the account and persistence foundation while keeping local saving as a safe fallback.

Added:

- Account page at `/en/auth` and `/ar/auth`.
- Email/password registration and login API routes.
- Secure HTTP-only session cookie backed by `auth_sessions`.
- PostgreSQL persistence using `@neondatabase/serverless`.
- Database tables for users, sessions, resume versions, and exported application kits.
- Studio save now syncs all resume versions to the database when signed in.
- Dashboard loads database-backed versions for signed-in users. Local-only users continue editing from Studio until they sign in.
- Exported application kits are saved to the database when the user is signed in.
- Manual schema file at `db/schema.sql`.

Environment variables:

```env
DATABASE_URL="postgres://..."
AUTH_SECRET="a-long-random-secret"
```

Recommended checks:

```bash
pnpm install
pnpm typecheck
pnpm build
```

## Phase 6 — Mobile Navigation, Autosave & Professional PDF Export

This phase fixes production UX issues found after Auth/DB testing and adds a stronger PDF export workflow.

Added/fixed:

- Mobile navbar menu now opens/closes correctly with accessible state, Escape support, and route-change closing.
- Studio now autosaves resume versions to localStorage while the user types.
- Signed-in users get debounced database sync for resume versions instead of relying only on a manual save action.
- Interview flow now includes explicit “Save answer” and “Save & continue” actions so answers are not lost when moving between questions.
- Manual Save still exists and forces account sync when the user is signed in.
- Professional PDF export actions for:
  - Resume PDF
  - Cover Letter PDF
  - Full Application Kit PDF
- PDF export opens a clean A4 print document with template-aware styling and proper RTL/LTR direction.
- Text Application Kit export remains available for quick copying or archival.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 7A — Plan Limits, i18n Normalization & Production Cleanup

This phase prepares the product for a cleaner Free/Pro path without adding payment processing yet.

Added/fixed:

- Added a plan foundation with `free`, `pro`, and `team` plan definitions.
- Added a `plan` column to `auth_users` with a safe `free` default.
- Returned the user plan from `/api/auth/me`, login, and registration flows.
- Added Free-plan usage visibility in Studio and Dashboard.
- Disabled creating/duplicating extra resume versions once the Free limit is reached.
- Kept existing saved versions safe; limits only block creating additional versions.
- Centralized Auth, AuthStatus, Dashboard, and Plan UI copy in `src/lib/copy.ts`.
- Added page-level SEO metadata through `src/lib/seo.ts`.
- Updated sitemap and robots to use the same centralized SEO route map.
- Removed unused helper functions and cleanup leftovers.
- Removed duplicate favicon output and generated TypeScript cache files from the final package.

Recommended checks:

```bash
pnpm typecheck
pnpm build
```

## Phase 7B — Billing Foundation & Server-side Limits

This phase moves the Free/Pro boundaries from UI-only hints into server-enforced behavior.

Added/fixed:

- Added protected `/en/billing` and `/ar/billing` pages.
- Added optional RevenueCat hosted checkout, portal redirect, and webhook routes:
  - `/api/billing/checkout`
  - `/api/billing/portal`
  - `/api/billing/webhook`
- Added server-side plan checks for:
  - Resume version creation/sync
  - AI job-match analysis
  - PDF exports
- Added monthly usage events in `plan_usage_events`.
- Added `/api/usage` and `/api/usage/pdf-export` endpoints.
- Added account-aware navigation so Dashboard/Billing links appear only for signed-in users.
- Added role support through the `role` column on `auth_users`.

Optional billing environment variables:

```env
NEXT_PUBLIC_REVENUECAT_WEB_API_KEY=""
REVENUECAT_SECRET_API_KEY=""
REVENUECAT_PRO_PURCHASE_URL=""
REVENUECAT_TEAM_PURCHASE_URL=""
REVENUECAT_CUSTOMER_PORTAL_URL="https://app.revenuecat.com/"
REVENUECAT_WEBHOOK_AUTHORIZATION="Bearer replace-with-random-secret"
REVENUECAT_PRO_ENTITLEMENT_ID="pro"
```

## Phase 8 — Production DB, API Protection & Maintenance Pass

This phase improves maintainability and production safety without changing the core UI direction.

Added/fixed:

- Replaced ad-hoc schema setup with versioned runtime migrations using `schema_migrations`.
- Updated `db/schema.sql` to mirror the runtime migration structure.
- Added expired-session cleanup during authenticated requests.
- Added lightweight rate limiting for auth, AI chat, job-match analysis, and PDF export usage.
- Centralized JSON body parsing and API error shapes in `src/lib/server/http.ts`.
- Fixed duplicate React keys in resume template previews by de-duplicating skill chips and using stable indexed keys.
- Improved Studio save reliability by keeping refs for the latest resume versions and active version before manual/cloud sync.
- Dashboard is now account-scoped and redirects guests to the account page.

Recommended checks:

```bash
pnpm install
pnpm typecheck
pnpm build
```

## Phase 9 — Responsive Navigation, Workflow UX & Competitive Resume Signals

This phase focuses on the parts users notice immediately: responsive navigation, the Studio workflow, and clearer resume-quality signals.

Added/fixed:

- Fixed logged-in navbar crowding on tablet/mobile widths by moving account controls behind the mobile menu until `xl` screens.
- Kept the desktop navigation stable at wide widths and prevented medium-screen overlap.
- Rebuilt the Studio top workflow card into three clickable stages:
  - Interview opens the guided interview and resume preview.
  - Optimize opens ATS review and job-match analysis.
  - Finalize opens the application kit for export.
- Moved export actions into a compact menu so the Studio header stays clean.
- Added application tracking metadata per resume version:
  - Application status
  - Follow-up date
- Showed status and follow-up data in Dashboard and Application Kit output.
- Added recruiter-readiness signals inspired by mature resume tools:
  - Evidence score
  - Formatting score
  - Recruiter scan score
  - Keyword context score
  - Risk signals
- Added `NEXT_PUBLIC_LAUNCH_FREE_MODE` so the product can run as a generous free beta before paid limits are gradually enabled.
- Fixed stale imports for `rateLimitError` so AI/chat/PDF API routes import API errors from `src/lib/server/http.ts`.

Recommended checks:

```bash
pnpm install
pnpm typecheck
pnpm build
```

## Phase 10 — Template-aware PDF System & Navbar Stability

This phase improves the final export experience and fixes signed-in navigation crowding.

Added/fixed:

- Prevented the AppLogo from wrapping on signed-in English layouts.
- Kept Billing available through account/mobile navigation while removing it from the crowded desktop pill.
- Made desktop nav links whitespace-safe and capped the nav width so account controls do not force overlap.
- Added a PDF template selector directly inside the Studio export menu.
- Reworked `src/lib/pdf-export.ts` so every resume template has a matching A4 PDF identity:
  - Executive Clean
  - Modern Tech
  - Arabic Professional
  - Compact ATS
  - Fresh Graduate
  - Creative Profile
  - Product Manager
  - Developer Focus
- Added matching visual identity for Resume PDF, Cover Letter PDF, and Application Kit PDF.
- Improved RTL support inside printed documents by explicitly reordering sidebar and compact layouts.
- De-duplicated PDF skill chips before rendering to avoid repeated visual tags.

Recommended checks:

```bash
pnpm install
pnpm typecheck
pnpm build
```

## Phase 11 — Application tracking and RevenueCat billing clarity

- Added advanced per-version application tracking fields: job source, applied date, interview date, recruiter details, follow-up date, and next action.
- Added tracking visibility inside Dashboard application cards so each resume version acts like a lightweight job application record.
- Added a RevenueCat setup guide inside the Billing page with environment variable status checks and exact guidance for purchase links, entitlement ids, dashboard URL, and webhook authorization.
- Kept billing optional so the product can continue running in launch-free mode while RevenueCat setup is incomplete.
