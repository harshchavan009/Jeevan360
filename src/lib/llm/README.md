# Server-Only LLM Module (`src/lib/llm/`)

## Security Rules
1. **Never paste real API keys inside any file in `src/` or commit them to Git.**
2. Store real keys exclusively in:
   - **Local development:** `.env.local` (already excluded by `.gitignore`).
   - **Production hosting (Vercel / Railway / Render):** your host's encrypted Environment Variables panel.
3. Both `config.ts` and `provider.ts` include a runtime guard throwing an error if ever imported in browser/client code.
4. Never prefix provider keys with `NEXT_PUBLIC_`.

## Supported Environment Variables
```env
# Option A: Google Gemini (Google AI Studio key starting with AIza...)
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash

# Option B: Anthropic Claude
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-3-5-sonnet-latest
```

When no valid key is set (or if an upstream call fails), Bhasha Assistant automatically falls back to the grounded local RAG educational mode using the 21 articles and 42 glossary terms.
