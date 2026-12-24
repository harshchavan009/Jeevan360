/**
 * Server-only LLM configuration loader.
 * API keys are read ONLY from server environment variables (.env.local / host secrets)
 * and NEVER embedded in source code or exposed to browser bundles.
 */

if (typeof window !== "undefined") {
  throw new Error("Security violation: src/lib/llm/config.ts must never be imported in client code.");
}

export type LlmProviderName = "gemini" | "anthropic" | "none";

export interface LlmConfig {
  provider: LlmProviderName;
  apiKey: string;
  model: string;
  configured: boolean;
}

export function getLlmConfig(): LlmConfig {
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || "";
  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash",
      configured: true,
    };
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim() || "";
  if (anthropicKey) {
    return {
      provider: "anthropic",
      apiKey: anthropicKey,
      model: process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-sonnet-latest",
      configured: true,
    };
  }

  return {
    provider: "none",
    apiKey: "",
    model: "",
    configured: false,
  };
}
