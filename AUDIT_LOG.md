# JEEVAN360 AUDIT LOG

Project: **JEEVAN360** (Independent educational life insurance planning prototype for the SBI Life IdeationX 3.0 competition)
Workspace: `/Users/harsh/Desktop/Jeevan`
Date: 2026-12-19

> Independence notice: JEEVAN360 is an independent prototype. It is not an official SBI Life product and does not imply endorsement, partnership, or regulatory certification.

---

## Phase A: Discovery and Baseline

- Inspected `/Users/harsh/Desktop/Jeevan`: directory was completely empty (no files, no `package.json`, no `.git`, no Supabase migrations, no `MASTER PROJECT SPECIFICATION (JEEVAN360)` file).
- Shallow search across `/Users/harsh/Desktop`, `/Users/harsh/Downloads`, and `/Users/harsh` confirmed no existing JEEVAN360 repo or master specification file existed on disk.
- Environment: Node `v20.20.2`, npm `10.8.2`, macOS (zsh).
- User instructed `proceed`, so the full application was scaffolded cleanly from scratch against the prompt requirements.

---

## Phase B: Design System & Hard Style Constraints

Implemented palette via CSS variables in `src/app/globals.css`:
- Primary navy `#0F2942`, accent teal `#0D7A6E`, caution amber `#B45309`, crimson deficit `#B91C1C`, forest adequate `#15803D`, neutral canvas `#F6F8FA`, borders `#D8E0E8`.
- Typography: `Manrope` (headings) + `Inter` (UI) loaded via `next/font/google`, `tabular-nums` on all financial figures and tables.
- Controls: `6px`-`8px` border radius (zero pill buttons), Lucide icons only (zero emojis, zero cartoon graphics).
- Motion: purposeful gap bar width transition and smooth form transitions honoring `prefers-reduced-motion`.
- Hard constraint scan: removed 1 em dash found in `src/app/app/decoder/page.tsx:238` (replaced with `N/A`); 0 em dashes remain in UI copy.

---

## Phase C: Functionality Audit & Automated Verification Evidence

### 1. Build, Type-Check & Lint
- `npm run typecheck`: **PASS** (0 errors; added `src/types/pdf-parse.d.ts`).
- `npm test` (Vitest): **PASS** (2 files, **14/14 tests passed**).
  - Protection Gap engine: exact formula check, zero income warning, zero dependents sets future expenses PV to 0, negative inputs clamped, cover exceeding requirement returns gap 0, very large values stay finite.
  - FutureLife Simulator: immediate deficit when liabilities exceed corpus, sustained full horizon when well funded.
  - PDF tooling: rejects non-PDF magic bytes, generates real multi-page sample PDF and extracts fields with Page 1 / Page 2 source refs, generates real downloadable PDF report.
  - Bhasha Assistant RAG: refuses SBI Life quote fabrication, responds in Hindi and Gujarati with source citations.
  - Rate limiter: blocks requests over threshold.
- `npm run build`: **PASS** (0 errors, 0 warnings, all 40 routes compiled/generated).

**Bug found and fixed during testing:**
- `pdf-lib` default `useObjectStreams: true` caused `pdf-parse` to reject generated PDFs (`Invalid PDF structure`). Fixed by passing `{ useObjectStreams: false }` in `src/lib/pdf-tools.ts`.
- `prefer-const` ESLint error on `initialDeficit` in `src/lib/calculations.ts`. Fixed.
- `secure` cookie flag on `http://localhost:3000` in production mode (`npm start`). Updated `src/lib/auth.ts` to set `secure: isHttps || (process.env.NODE_ENV === "production" && !isDemoMode())` so local HTTP works while HTTPS production stays strictly `Secure`.

### 2. Live API, Auth, Two-User RLS & Security Suite (37/37 PASS)
Executed directly against the running production server at `http://localhost:3000`:

| Check | Expected | Actual | Status |
| --- | --- | --- | --- |
| `GET /` | 200 | 200 | PASS |
| CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` | Present | Present | PASS |
| Unauth `GET /app` | 307 to `/login` | 307 | PASS |
| Unauth `GET /api/{dashboard,assessments,vault,decoder,assistant}` | 401 | 401 (all 5) | PASS |
| Public routes `/how-it-works`, `/learn`, `/learn/[slug]`, `/contact`, `/privacy`, `/terms`, `/login`, `/register` | 200 | 200 (all 8) | PASS |
| `POST /api/auth/register` (User A & User B) | 201 | 201 | PASS |
| Duplicate email registration | 409 | 409 | PASS |
| `POST /api/demo/load` (User A) | 200 | 200 | PASS |
| `GET /api/assessments` (User A) | 2 demo assessments | 2 | PASS |
| User B `GET /api/assessments/[A-id]` | 404 | 404 | PASS |
| User B `GET /api/assessments/[A-id]/pdf` | 404 | 404 | PASS |
| User B `DELETE /api/assessments/[A-id]` | 404 | 404 | PASS |
| User A `GET /api/assessments/[A-id]/pdf` | Real `%PDF-` bytes | 200 (4983 bytes `%PDF-`) | PASS |
| User A signed download URL (`/api/files/download?token=...`) | 200 `%PDF-` | 200 | PASS |
| User B attempting User A's signed download URL | 403 | 403 | PASS |
| `POST /api/decoder` with fake `.pdf` plain text | 400 (magic bytes rejected) | 400 | PASS |
| `POST /api/assistant` SBI Life eShield Next premium query | Honest refusal | Refused | PASS |
| `POST /api/assistant` Gujarati query | Gujarati response | 200 | PASS |
| `POST /api/assistant` rate limit (>12/min) | 429 | 429 | PASS |
| `POST /api/contact` invalid payload | 400 | 400 | PASS |
| `POST /api/contact` valid payload | 201 persisted | 201 | PASS |

### 3. Live Browser Visual Check & Lighthouse (NOT COMPLETED - Environment Block)
- Attempted end-to-end visual verification in Chrome via the `browser` subagent at `1440px` and `390px`.
- Blocked by macOS permissions: `EPERM: operation not permitted, open '/Users/harsh/Library/Application Support/Google/Chrome/DevToolsActivePort'`.
- Consequently, visual breakpoint inspection (1440px, 1024px, 768px, 390px), console error capture inside Chrome, and measured Lighthouse scores **could not be executed** in this environment and are **not claimed**.

---

## Phase D: Security Pass

- **Secrets scan:** Confirmed zero API keys or server secrets in `src/app/` UI or `src/components/`. `GEMINI_API_KEY` is read strictly inside `src/app/api/assistant/route.ts`. `.env.example` contains placeholders only; `.env*` and `.data/` are in `.gitignore`.
- **Input validation:** All API routes validate payloads with Zod schemas (`src/lib/validation.ts`).
- **Authentication & Authorization:** HttpOnly HMAC-signed session cookies (`scrypt` + `timingSafeEqual` password hashing in demo mode), middleware redirect on `/app/*`, server-component check in `src/app/app/layout.tsx`, and owner-only checks on every API route and signed file download token.
- **File upload safety:** Size limit (5 MB), extension check, **magic-bytes check** (`%PDF-`, PNG, JPG headers), files saved outside `public/` in `.data/uploads/`, served via short-expiry HMAC-signed URLs bound to `userId`.
- **Rate limiting:** Applied to `/api/auth/*`, `/api/contact`, and `/api/assistant`.
- **Security headers:** Configured in `next.config.ts` (CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS in production, `poweredByHeader: false`, `productionBrowserSourceMaps: false`).
- **Dependency audit (`npm audit --omit=dev --audit-level=high`):**
  - `postcss <=8.5.22` (transitive inside `next@15.5.31`) — fix requires breaking upgrade to `next@16.x`.
  - `zod <4.6.6` — fix requires breaking upgrade to `zod@4.x`.
  - Left unforced to preserve build stability; track in future upgrade sprint.
- **Residual risks / not verified:** Not audited for formal IRDAI, DPDP Act, or SOC 2 compliance. Local demo mode stores data on disk in `.data/`; switch to hosted Supabase Postgres + RLS + private Storage (`DEMO_MODE=false`) before any real multi-user deployment.

---

## Phase E: Competition Readiness

- **4-lens review addressed:**
  1. *SBI Life senior management:* Clear business problem framing, feasibility via phased adoption path (`/how-it-works`), zero implied endorsement.
  2. *Insurance experts:* Proper terminology (sum assured, PPT, policy term, nominee Section 39, free-look 30 days under IRDAI 2024 framework, waiting period, exclusions), transparent conservative assumptions, visible disclaimers.
  3. *Technology judges:* Inspectable pure-function math engine, server-side RAG fallback with honest refusals, real PDF parsing + generation, unit tests, rate limiting, security headers, owner-only signed URLs.
  4. *Potential customers:* 3-step planner under 2 minutes, INR Indian digit grouping, prominent EN/HI/GU switcher, non-pushy educational next steps.
- **Deliverables created:** `DEMO_SCRIPT.md`, `/how-it-works` page, one-click `Load demo persona` & `Reset demo data` on `/app`.

---

## Phase F: Launch Readiness Checklist

| Item | Status | Notes |
| --- | --- | --- |
| Custom favicon (`src/app/icon.svg`), titles, meta & OG tags | Done | Configured in `src/app/layout.tsx` |
| No "Made with AI" / builder badges | Done | Clean custom UI |
| Privacy Policy (`/privacy`) & Terms (`/terms`) | Done | Plain language, prototype scope clear |
| Visible disclaimers in footer, PDFs, planner, simulator, decoder | Done | Included across all relevant screens |
| Custom 404 (`not-found.tsx`) & Error (`error.tsx`) pages | Done | Styled in JEEVAN360 design system |
| `README.md` & `DEMO_SCRIPT.md` | Done | Complete |
| Custom domain & HTTPS | Pending user input | Requires hosting/domain setup |
| Hosted Supabase credentials & SMTP | Pending user input | Migration SQL ready in `supabase/migrations/001_initial_schema.sql` |
| Server-side `GEMINI_API_KEY` | Optional / user input | Local EN/HI/GU RAG fallback works offline |
| Legal / compliance review | Pending user input | Required before any public production launch |
| Chrome visual audit & Lighthouse scores | Blocked (macOS `EPERM`) | Grant terminal/IDE access to Chrome DevTools port and re-run |


---

## Phase 2: Production-Grade Fintech Upgrade (2026-12-19)

### Changes Implemented
1. **Design Tokens & Shell (`globals.css`, `AppShell.tsx`, `ConsentBanner.tsx`)**
   - Switched strictly to Phase 2 palette (`#10243A` / `#193650` navy, `#087F68` emerald, `#E7F4EF` soft emerald, `#FAFAF7` warm white, `#E6E9ED` border, `#D99A35` warning, `#D9534F` error, `#16845B` success). Removed all orange/rust (`#C86428` / `#B25620`) accents.
   - Removed the dark gradient hero & 0% ring from `/app` and replaced with a calm financial-console layout.
   - Grouped sidebar navigation under `Plan`, `Learn`, `Protect`, and `Account` (added `/app/learn`, `/app/calculators`, `/app/claims`, `/app/settings`).
   - Added **Global Search Command Palette (`Cmd/Ctrl+K`)** backed by `/api/search`.
   - Added **Notification Bell dropdown** backed by `/api/notifications` with unread counter and mark-all-read.
   - Replaced bottom name/email block with an interactive **User Menu** (Profile/Settings, Language, Sign out).
   - Removed raw `DEMO_MODE` badge; displays discreet `"Sample data"` pill with tooltip only when sample records exist.
   - Added persistent **Cookie / Consent Banner** (`ConsentBanner.tsx`).
   - Removed duplicate language selector from Bhasha Assistant page.

2. **Dashboard (`/app`) & 6-Step Protection Planner (`/app/planner`)**
   - Dashboard: single summary band (Annual Income, Required Cover, Existing Cover, Gap) + horizontal stacked gap bar, assessment history trend chart (Recharts), activity timeline, compact quick-actions row, dynamic **Next steps** list with real progress count, upcoming renewals, and assessment-driven recommended reading.
   - Planner: rebuilt as a **6-step wizard** (`1. Personal`, `2. Family`, `3. Liabilities`, `4. Existing Cover`, `5. Goals & Savings`, `6. Result`) with compact numbered stepper, empty guided fields (`EMPTY_PROTECTION_INPUTS`), explicit `"Use sample persona"`, debounced **DB draft autosave** (`/api/planner-draft`), resume banner, Reset confirmation modal, sticky live estimate panel with stacked bar, formula/assumptions toggle, and Step 6 PDF download + next actions.

3. **FutureLife Simulator (`/app/simulator`) & Reports (`/app/reports`)**
   - Simulator loads the user's latest saved assessment automatically (`"Based on your assessment of <date>"`).
   - Added **5 transparent scenario presets** (`Primary earner unavailable`, `Loss of monthly income`, `Unexpected responsibility`, `Increased education costs`, `Outstanding loan obligations`).
   - Displays runway in **years and months**, first shortfall year, depletion marker line, **year-by-year reconciliation table**, and **save/delete simulations** via `/api/simulations`.
   - Reports table upgraded with status badges (`Covered` / `Gap identified`), inline full report view toggle, side-by-side comparison deltas, and real PDF download.

4. **Multilingual Content, Two-Pane Assistant (`/app/assistant`) & Two-Pane Decoder (`/app/decoder`)**
   - Expanded `src/lib/articles.ts` to **21 original, cited articles across 7 categories**.
   - Created `src/lib/glossary.ts` with **42 insurance terms translated across EN, HI, and GU** (flagged for native-speaker review before public launch).
   - Assistant rebuilt as a **two-pane layout** (left: searchable 42-term glossary; right: messages with copy, thumbs feedback, regenerate, source chips, safe suggestions).
   - Decoder rebuilt as a **two-pane review screen** (left: PDF iframe preview with `#page=N`; right: extracted fields with **Jump to page**, `Not found in document` badge, processing stages, and `Save to Vault` link).

5. **Vault (`/app/vault`), In-App Learn (`/app/learn`), Calculators (`/app/calculators`), Claims (`/app/claims`), Settings (`/app/settings`)**
   - Fixed Vault toolbar (working search input, category filter, sort), status badges (`Active`, `Renews in Nd`, `Expired / Overdue`), and added **Family & Nominees** tab backed by `/api/family`.
   - Added `/app/learn` inside the app shell with bookmarks and assessment-driven recommendations.
   - Added `/app/calculators` (Education/Inflation future cost, Retirement corpus, Illustrative term range).
   - Added `/app/claims` (Interactive document checklist linked to Vault categories + consented callback lead form backed by `/api/callbacks`).
   - Added `/app/settings` (Profile, language, notification preferences, password change, JSON data export `/api/settings/export`, cascading account deletion with confirmation).

### Verification Evidence (Phase 2)
- `npm run typecheck`: **PASS** (`0` errors)
- `npm test`: **PASS** (`3` test files, **`22/22` tests passed** — including 21 articles check, 42 EN/HI/GU glossary terms check, 5 scenario presets, runway/series zero-year reconciliation, additional calculators, PDF magic bytes/extraction/generation, RAG refusals, rate limiter)
- `npm run build`: **PASS** (`68/68` routes compiled cleanly)
- Phase 2 live API & isolation suite: **`16/16` PASS** (401 auth checks, two-user `/api/family` isolation, real notifications, global search, simulations, JSON export, callback lead persistence, cascading account deletion)
- Unverified in this environment: Live Chrome screenshots in `/docs/screenshots` and Lighthouse scores remain **unverified** due to the macOS `EPERM` block on Chrome's `DevToolsActivePort`.


---

## Phase 3: Authentication Fix, Bug Cleanup, and Competition Upgrades (2026-12-24)

### 1. Root Cause & Authentication Upgrade
- Earlier Safari sign-in failures stemmed from sending `Strict-Transport-Security` on plain `http://localhost:3000`, using `router.push()` before the `HttpOnly` cookie committed, and IP-only rate limiting that counted successful logins.
- Upgraded `src/lib/auth.ts`, `src/lib/rate-limit.ts`, `src/lib/server-store.ts`, `src/app/api/auth/{login,register,forgot-password,sessions}/route.ts`, `src/app/login/page.tsx`, and `src/app/register/page.tsx`:
  - DB-backed persistent sessions (`sessions[]` in `.data/jeevan360-db.json`) with revocation on logout and `"Sign out other sessions"` in Settings.
  - Failed-attempts-only rate limiting keyed by `IP + email`, reset immediately on successful login, returning `"Too many failed attempts. Try again in N minutes."`.
  - Specific safe error messages (`"No account found for this email."`, `"Incorrect password. Please try again."`).
  - Email normalised (`trim().toLowerCase()`) everywhere; names displayed in title case (`toTitleCaseName()`).
  - Show/hide password toggle and `"Remember me"` (`30 days` vs `24 hours`).
  - Working end-to-end local dev password reset flow (`POST`/`PUT /api/auth/forgot-password`).

### 2. UI, Life-Insurance Scope & Product Upgrades
- **Global & CSS:** Fixed tight heading letter-spacing (`letter-spacing: normal` in `src/app/globals.css`).
- **Dashboard (`/app`):** Replaced `N/A` tiles with guided states, capitalized user greeting, and added transparent **Protection Score (0 to 100)** computed from real records (`25` assessment + `35` cover ratio + `15` nominee + `15` vault + `10` renewal).
- **Planner (`/app/planner`):** Draft resume banner appears **only** when a real non-empty draft exists (with timestamp + `"Start over"`), autosaves only after real input, and includes a live **"What changes your gap"** panel (`+₹50 L` cover, clear home loan, `-5` support years).
- **Simulator (`/app/simulator`):** Reads latest saved assessment **or** active planner draft (`"Based on your planner draft from <date>"`), fixed grammar/pluralisation (`"1 year 1 month"`, `"2 years"`, `"20+ years"`), removed unused setter lint warning.
- **Calculators (`/app/calculators`):** Live Indian digit grouping (`₹15,00,000`), formulas & assumptions under every result, and `"How these calculators connect to your plan"` link.
- **Claims & Help (`/app/claims`):** Removed general-insurance health item; life-insurance-only checklist linked to Vault, styled selects, 10-digit Indian mobile validation, **10-question FAQ accordion**, and **Support Ticket form** (`/api/support`).
- **Vault (`/app/vault`):** Clear button on search input, distinct empty states (`"Your vault is empty"` vs `"No vault documents match your filter"`).
- **Policy Decoder (`/app/decoder`):** Drag/upload dropzone directly inside empty state, downloadable fictional specimen PDF (`/api/decoder/sample`), and one-click **`Try with sample policy`** button.
- **Settings (`/app/settings`):** Rebuilt as a **two-column layout** (`Profile`, `Preferences`, `Security & Sessions`, `Privacy & Data`, `Danger Zone`), read-only email, active sessions list + revoke others, stored consent preferences, JSON export, typed `DELETE` confirmation.
- **Bhasha Assistant (`/app/assistant`):** In-chat language selector synced with global language.
- **Public Homepage (`/`) & About (`/about`):** Single clean header bar (no double header, no Sign out next to Open workspace), left-aligned hero with WCAG AA dark overlay scrim, non-overlapping 5-icon milestone row, and dedicated `/about` page with cited Swiss Re source, pilot metrics, and roadmap.

### 3. Verification Evidence (Phase 3)
- `npm run typecheck`: **PASS** (`0` errors)
- `npm test`: **PASS** (`3` files, **`22/22` tests passed** — including `"1 year 1 month"` and `"2 years"` grammar checks)
- `npm run build`: **PASS** (`72/72` routes compiled cleanly)
- Live Phase 3 Auth Persistence & Feature Suite: **`18/18` PASS** (register + title case, logout revokes session `401`, 3x login with mixed case/spaces, unknown email & wrong password errors, reset failed bucket, multiple sessions tracked & revoked, dev password reset flow, `%PDF-` sample policy endpoint, `/about` `200`, support ticket `201`, cascading account delete `200`).
- **Unverified in this environment:** Automated Chrome browser screenshots (`/docs/screenshots`) and measured Lighthouse scores remain unverified due to macOS `EPERM` on Chrome's `DevToolsActivePort`.


---

## Phase 4: RAG Pipeline, Legal Pages, Feedback & Admin Pilot Console (2026-12-24)

### Changes Implemented
- **Server-Side AI Env Setup:** Configured `GEMINI_API_KEY` and `GEMINI_MODEL` exclusively in `.env.local` (verified gitignored via `git check-ignore -v .env.local`; never committed or leaked into client bundles).
- **RAG Pipeline (`src/lib/rag.ts`):** Indexes all **21 articles**, **42 multilingual glossary terms**, and core IRDAI knowledge chunks with weighted keyword + token retrieval returning top grounded excerpts and clickable source chips.
- **Bhasha Assistant Upgrade (`/api/assistant`, `/api/assistant/conversations`, `/api/feedback`):** Added conversation CRUD, persisted thumbs up/down feedback, strict source grounding, honest `"Live AI"` vs `"Local educational mode"` badge, and graceful fallback when the upstream LLM returns non-200.
- **Legal & Admin Pages:** Added dedicated `/disclaimer` page linked in footer, protected `/admin` pilot metrics console, and `/api/admin/metrics` returning **aggregate counts only (zero personal data)**.

### Verification Evidence (Phase 4)
- `npm run typecheck`: **PASS** (`0` errors)
- `npm test`: **PASS** (`3` files, **`22/22` tests passed**)
- `npm run build`: **PASS** (`77/77` routes compiled cleanly)
- Secret leak scan (`src/` and `.next/static/`): **CLEAN (zero leaks)**
- Live endpoint checks:
  - `GET /disclaimer` → `200`
  - Unauth `GET /admin` → `307` redirect
  - Unauth `GET /api/admin/metrics` → `401`
  - Auth `GET /api/admin/metrics` → `200` (`21` articles, `7` categories, `42` glossary terms)
  - `POST /api/assistant/conversations` → `201`, `DELETE` → `200`
  - `POST /api/assistant` → `200` (`sources=3`, `providerConfigured=True`, `mode=local_rag_fallback` — upstream Gemini endpoint rejected the supplied `AQ.Ab8...` token format, so the grounded fallback responded cleanly without crashing)
  - `POST /api/feedback` → `200`
- **Still unverified in this environment:** Automated Chrome screenshots (`/docs/screenshots`), measured Lighthouse scores (macOS `EPERM` on Chrome `DevToolsActivePort`), live Gemini generation with a valid Google AI Studio `AIza...` key, and native-speaker review of Hindi/Gujarati translations.


---

## Phase 5: Auth Doctor, Static Audit, My Policies, .ics, SEO & Public Glossary (2026-12-24)
- Added `scripts/auth-doctor.mjs` (`npm run auth:doctor`) and `scripts/audit-static.mjs` (`npm run audit:static` → `docs/STATIC_DATA_REPORT.md`).
- Changed login errors to generic `"Incorrect email or password."` with server-side reason logging only.
- Fixed Planner zero-state, replaced invented term rate estimator with **Premium Affordability Check**, removed duplicate Decoder upload button and Assistant language selector, fixed article citation to IRDAI handbook, updated homepage hero buttons (`"Start the planner"` + `"See how it works"`).
- Added **`/app/policies`** (My Policies Tracker + `/api/policies` + **`.ics` calendar export** `/api/policies/[id]/ics`), **`/api/health`**, **`/glossary`** (public searchable EN/HI/GU), **`/sitemap.xml`**, **`/robots.txt`**, **`docs/credits.md`**, and **`docs/READINESS_REPORT.md`**.
- Verification: `typecheck` PASS (`0` errors), `npm test` PASS (`22/22`), `npm run build` PASS (`83/83` routes), Git secret scan CLEAN, live Phase 5 suite `8/8` PASS.
