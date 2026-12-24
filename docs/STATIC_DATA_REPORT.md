# JEEVAN360 Static Data Audit Report

Generated: 2026-12-24T05:14:44.140Z
Files scanned: 90
Findings: 8

| File | Line | Pattern | Match |
| --- | --- | --- | --- |
| `src/app/app/planner/page.tsx` | 150 | Internal sample persona ref | `Aarav Kulkarni` |
| `src/app/app/planner/page.tsx` | 478 | Hardcoded rupee literal | `₹50` |
| `src/lib/articles.ts` | 343 | Hardcoded rupee literal | `₹20` |
| `src/lib/calculations.ts` | 348 | Hardcoded rupee literal | `₹10,00,000` |
| `src/lib/demo-persona.ts` | 65 | Internal sample persona ref | `Aarav Kulkarni` |
| `src/lib/format.ts` | 12 | Hardcoded rupee literal | `₹0` |
| `src/lib/format.ts` | 22 | Hardcoded rupee literal | `₹0` |
| `src/lib/pdf-tools.ts` | 384 | Internal sample persona ref | `Aarav Kulkarni` |

> Note: Demo persona constants inside `src/lib/demo-persona.ts` and `src/lib/calculations.ts` are intentionally isolated behind explicit user actions ("Load sample persona").