# JEEVAN360 Three-Minute Competition Demo Script

Independent educational prototype for SBI Life IdeationX 3.0.
Ensure the local server is running (`npm run dev` or `npm start`) at `http://localhost:3000`.

## Pre-Demo Setup (10 seconds before presenting)
1. Register a fresh demo account (or sign in to your prepared presenter account).
2. On `/app`, click **Load demo persona** once if you want pre-populated history, or leave it empty to click it live during the demo.
3. Confirm the header shows **DEMO_MODE** clearly.

---

## 0:00 to 0:20 — Landing Page (`/`)
- **Click / Show:** Open `/` at 1440px width.
- **Point out:** The independence banner, the problem statement in one screen, and the live-calculated illustrative breakdown card (not hardcoded fake counters).
- **Spoken point:** "First-time Indian life insurance buyers struggle with three things: opaque thumb rules like 10x income, contract jargon buried in PDFs, and English-only explanations. JEEVAN360 is an independent educational prototype that solves all three before a buyer ever talks to an advisor."

## 0:20 to 1:10 — Protection Gap Planner (`/app/planner`)
- **Click / Show:** Open `/app/planner`, click **Prefill demo persona**, step quickly through Step 1 → Step 2 → Step 3.
- **Action:** Change **Inflation (% p.a.)** from `6` to `7` or **Years of support** from `20` to `15` and watch the protection gap and animated coverage bar update instantaneously.
- **Click:** Toggle **Show formula & methodology**, then click **Save assessment**.
- **Spoken point:** "Unlike a quote calculator that hides its math, every input and assumption is editable. Here the formula adds liabilities, present value of future household expenses, and education goals, subtracts savings, then subtracts existing cover. Employer group cover triggers an automatic warning because it ends if you change jobs."

## 1:10 to 1:50 — FutureLife Simulator (`/app/simulator`)
- **Click / Show:** Navigate to `/app/simulator`.
- **Action:** Drag **Scenario A life cover** and **Scenario B life cover** sliders while pointing at the Recharts line redrawing live.
- **Spoken point:** "Instead of throwing a scary crore figure at a family, the simulator translates cover into years of household runway. Judges and buyers can immediately see the shortfall year under Scenario A versus Scenario B. Everything is clearly labelled hypothetical."

## 1:50 to 2:25 — Bhasha Assistant (`/app/assistant`)
- **Click / Show:** Navigate to `/app/assistant`.
- **Action:** Switch the dropdown to **ગુજરાતી (Gujarati)** or **हिन्दी (Hindi)** and click a suggested question (for example, the free-look period question). Then ask `"What is the exact premium for SBI Life eShield Next?"` in English to show the honest refusal guardrail.
- **Spoken point:** "Regional families can ask questions in English, Hindi, or Gujarati and see cited IRDAI policyholder references. Crucially, the assistant refuses to invent insurer-specific premiums or give regulated advice."

## 2:25 to 2:50 — Policy Decoder (`/app/decoder`) & Family Vault (`/app/vault`)
- **Click / Show:** Open `/app/decoder`, select the decoded sample schedule (`Illustrative_Term_Schedule_Demo.pdf`). Point to the **Source Page** column (`Page 1`, `Page 2`) and the honest `Not found in document` handling.
- **Click / Show:** Open `/app/vault` to show categorized documents, upcoming renewal countdowns, and private signed download links.
- **Spoken point:** "Every uploaded file is validated by its `%PDF-` magic bytes server-side, stored outside the public folder, and served only via short-expiry signed URLs to the authenticated owner."

## 2:50 to 3:00 — Dashboard (`/app`) & Reports (`/app/reports`)
- **Click / Show:** Return to `/app` showing the saved assessments trend chart and activity feed. Mention `/app/reports` for side-by-side comparison and real downloadable PDF generation.
- **Closing spoken point:** "JEEVAN360 turns confusion into transparent readiness, works cleanly offline in demo mode with zero fabricated metrics, and has a phased path to insurer adoption via consented advisor handoff and compliance review."

---

## Fallback Plan (if network or external LLM is unavailable)
- **LLM unavailable:** Leave `GEMINI_API_KEY` unset. Bhasha Assistant automatically uses the labelled **Local RAG Educational Fallback** covering EN, HI, and GU with cited sources.
- **Supabase unavailable:** Keep `DEMO_MODE=true`. Auth, server-side persistence (`.data/jeevan360-db.json`), private file storage (`.data/uploads/`), and ownership checks all continue working locally with zero external dependencies.
