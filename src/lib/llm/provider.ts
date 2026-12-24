import type { SupportedLanguage } from "@/lib/knowledge-base";
import { getLlmConfig } from "./config";

if (typeof window !== "undefined") {
  throw new Error("Security violation: src/lib/llm/provider.ts must never be imported in client code.");
}

export interface LlmAnswerRequest {
  question: string;
  language: SupportedLanguage;
  history: { role: string; content: string }[];
  contextChunks: { title: string; text: string }[];
}

export interface LlmAnswerResult {
  text: string | null;
  mode: "live_ai_gemini" | "live_ai_anthropic" | "local_rag_fallback";
}

function buildSystemPrompt(
  language: SupportedLanguage,
  contextChunks: { title: string; text: string }[]
): string {
  const langName =
    language === "hi"
      ? "Hindi in Devanagari script"
      : language === "gu"
        ? "Gujarati in Gujarati script"
        : "plain English";

  const contextBlock = contextChunks
    .map((c, i) => `[Source ${i + 1}: ${c.title}]\n${c.text.slice(0, 700)}`)
    .join("\n\n");

  return [
    "You are Bhasha Assistant inside JEEVAN360, an independent educational life insurance planning helper for India.",
    `Respond strictly in ${langName}.`,
    "Use ONLY the grounded reference excerpts below when answering facts. If the excerpts do not support an answer, state plainly that you cannot verify it.",
    "Never invent specific insurer premiums, product names, claim settlement ratios, or brochures.",
    "Never give personalised or regulated financial advice. Remind users to verify against official policy contracts and IRDAI-licensed advisors.",
    "Focus only on individual life insurance. Do not use em dashes.",
    contextBlock ? `\nGrounded references:\n${contextBlock}` : "",
  ].join(" ");
}

export async function generateGroundedAnswer(req: LlmAnswerRequest): Promise<LlmAnswerResult> {
  const cfg = getLlmConfig();
  if (!cfg.configured) {
    return { text: null, mode: "local_rag_fallback" };
  }

  const systemInstruction = buildSystemPrompt(req.language, req.contextChunks);

  if (cfg.provider === "gemini") {
    const contents = [
      ...req.history.slice(-6).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      { role: "user", parts: [{ text: req.question }] },
    ];

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents,
            generationConfig: { temperature: 0.25, maxOutputTokens: 500 },
          }),
        }
      );
      if (!res.ok) return { text: null, mode: "local_rag_fallback" };
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
      return { text, mode: text ? "live_ai_gemini" : "local_rag_fallback" };
    } catch {
      return { text: null, mode: "local_rag_fallback" };
    }
  }

  if (cfg.provider === "anthropic") {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": cfg.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: cfg.model,
          max_tokens: 500,
          system: systemInstruction,
          messages: [
            ...req.history.slice(-6).map((m) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.content,
            })),
            { role: "user", content: req.question },
          ],
        }),
      });
      if (!res.ok) return { text: null, mode: "local_rag_fallback" };
      const data = (await res.json()) as {
        content?: { type: string; text?: string }[];
      };
      const text = data.content?.find((c) => c.type === "text")?.text?.trim() || null;
      return { text, mode: text ? "live_ai_anthropic" : "local_rag_fallback" };
    } catch {
      return { text: null, mode: "local_rag_fallback" };
    }
  }

  return { text: null, mode: "local_rag_fallback" };
}
