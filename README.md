# JEEVAN360

Independent educational life insurance planning prototype built for the **SBI Life IdeationX 3.0** business ideation competition.

> **Disclaimer:** JEEVAN360 is an independent prototype. It is not an official SBI Life Insurance product, does not imply endorsement, and does not sell insurance or provide regulated financial advice.

---

## Quick Start (Local Demo Mode)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

When Supabase credentials are omitted and `DEMO_MODE=true`, the app runs in **local server-side demo mode**:
- Accounts, assessments, decoded PDFs, Family Vault metadata, chat history, bookmarks, contact submissions, and activity events persist on disk in `.data/jeevan360-db.json` (gitignored, server-side only, never in `localStorage`).
- Uploaded PDFs/images are stored privately in `.data/uploads/` (outside `public/`) and served only through short-expiry HMAC-signed URLs verified against the authenticated session owner.
- Passwords are hashed using Node `crypto.scryptSync` with per-user random salt and constant-time comparison.
- Bhasha Assistant uses the clearly labelled **Local RAG Educational Fallback** in English, Hindi, and Gujarati when `GEMINI_API_KEY` is not set.

## Scripts

```bash
npm run dev         # Start local development server (Turbopack)
npm run typecheck   # Run strict TypeScript check
npm run lint        # Run ESLint
npm test            # Run Vitest unit tests (calculations, simulator, PDF, RAG, rate limiter)
npm run build       # Build production bundle
npm start           # Start production server
```

## Environment Variables

See `.env.example` for the full list:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | No | App origin URL (default `http://localhost:3000`) |
| `DEMO_MODE` | No | `true` enables local server-side demo store when Supabase is unset |
| `NEXT_PUBLIC_DEMO_MODE` | No | Client-side demo mode indicator flag |
| `SESSION_SECRET` | Prod | HMAC signing secret (min 24 chars in production) |
| `NEXT_PUBLIC_SUPABASE_URL` | Prod | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Prod | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Prod | Server-only Supabase service key (never expose to client) |
| `GEMINI_API_KEY` | Optional | Server-only Gemini API key for Bhasha Assistant |

## Supabase Setup (Production)

1. Create a Supabase project.
2. Run the SQL migration in [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) to create all tables and enable Row Level Security (RLS) policies on every user-owned table.
3. Run [supabase/seed.sql](supabase/seed.sql) to seed sample articles.
4. Create a private Storage bucket named `family-vault`.
5. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, and set `DEMO_MODE=false`.

## Core Features & Routes

- `/` — Problem overview with live illustrative calculation breakdown
- `/how-it-works` — Competition presentation (Problem, Solution, Impact assumptions, Phased implementation)
- `/learn` & `/learn/[slug]` — Searchable, category-filtered educational articles with bookmarks
- `/contact` — Validated backend-persisted contact/feedback form
- `/privacy` & `/terms` — Plain-language legal & prototype scope pages
- `/login` & `/register` — Authentication with password validation and forgot-password flow
- `/app` — Dashboard backed by real database records + Load/Reset demo persona
- `/app/planner` — 3-step Protection Gap Planner with editable assumptions & formula breakdown
- `/app/simulator` — FutureLife Scenario A vs B runway simulator (Recharts)
- `/app/assistant` — Bhasha Assistant (EN/HI/GU) with cited sources & refusal guardrails
- `/app/decoder` — Policy PDF Decoder with magic-bytes verification & page references
- `/app/vault` — Private Family Vault with categories, search, renewal tracking, signed URLs
- `/app/reports` — Side-by-side assessment comparison & real downloadable PDF generation

## Deployment

Deploy to any Node.js host supporting Next.js 15 (such as Vercel, Railway, or Render):
1. Set production environment variables (never commit `.env` files).
2. Set `DEMO_MODE=false` with real Supabase credentials for multi-user persistent cloud storage.
3. Confirm HTTPS is enforced (enables `HSTS` and `Secure` session cookies automatically).
