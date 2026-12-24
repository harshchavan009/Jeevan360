import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { answerWithLocalRag, type SupportedLanguage } from "@/lib/knowledge-base";
import { retrieveTopChunks } from "@/lib/rag";
import { checkRateLimit } from "@/lib/rate-limit";
import { logActivity, readDb, writeDb } from "@/lib/server-store";
import { assistantRequestSchema } from "@/lib/validation";

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  return { apiKey, model };
}

async function tryGeminiAnswer(params: {
  question: string;
  language: SupportedLanguage;
  history: { role: string; content: string }[];
  contextChunks: { title: string; text: string }[];
}): Promise<string | null> {
  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) return null;

  const langName =
    params.language === "hi"
      ? "Hindi in Devanagari script"
      : params.language === "gu"
        ? "Gujarati in Gujarati script"
        : "plain English";

  const contextBlock = params.contextChunks
    .map((c, i) => `[Source ${i + 1}: ${c.title}]\n${c.text.slice(0, 700)}`)
    .join("\n\n");

  const systemInstruction = [
    "You are Bhasha Assistant inside JEEVAN360, an independent educational life insurance planning helper for India.",
    `Respond strictly in ${langName}.`,
    "Use ONLY the grounded reference excerpts below when answering facts. If the excerpts do not support an answer, state plainly that you cannot verify it.",
    "Never invent specific insurer premiums, product names, claim settlement ratios, or brochures.",
    "Never give personalised or regulated financial advice. Remind users to verify against official policy contracts and IRDAI-licensed advisors.",
    "Focus only on individual life insurance. Do not use em dashes.",
    contextBlock ? `\nGrounded references:\n${contextBlock}` : "",
  ].join(" ");

  const contents = [
    ...params.history.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: params.question }] },
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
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
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  const messages = db.chatMessages
    .filter((m) => m.userId === user.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return NextResponse.json({
    messages,
    providerConfigured: Boolean(getGeminiConfig().apiKey),
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const rl = checkRateLimit(`assistant:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached for Bhasha Assistant. Please wait a few seconds." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = assistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid question." },
      { status: 400 }
    );
  }

  const db = readDb();
  const priorHistory = db.chatMessages
    .filter((m) => m.userId === user.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const userMessage = {
    id: crypto.randomUUID(),
    userId: user.id,
    role: "user" as const,
    language: parsed.data.language,
    content: parsed.data.question,
    sources: [] as { title: string; url: string }[],
    mode: "user",
    createdAt: new Date().toISOString(),
  };

  // Strict local guardrail first (never invent SBI Life premiums or give regulated advice)
  const ragFallback = answerWithLocalRag(parsed.data.question, parsed.data.language);
  const retrievedChunks = retrieveTopChunks(parsed.data.question, parsed.data.language, 4);

  let assistantText = ragFallback.reply;
  let mode: string = ragFallback.mode;
  const sources =
    retrievedChunks.length > 0 && !ragFallback.refused
      ? retrievedChunks.slice(0, 3).map((c) => ({ title: c.title, url: c.url }))
      : ragFallback.sources;

  if (!ragFallback.refused && getGeminiConfig().apiKey) {
    const llmReply = await tryGeminiAnswer({
      question: parsed.data.question,
      language: parsed.data.language,
      history: priorHistory,
      contextChunks: retrievedChunks,
    });
    if (llmReply) {
      assistantText = llmReply;
      mode = "live_ai_gemini";
    }
  }

  const assistantMessage = {
    id: crypto.randomUUID(),
    userId: user.id,
    role: "assistant" as const,
    language: parsed.data.language,
    content: assistantText,
    sources,
    mode,
    feedback: null,
    createdAt: new Date(Date.now() + 1).toISOString(),
  };

  db.chatMessages.push(userMessage, assistantMessage);
  logActivity(
    db,
    user.id,
    "Bhasha Assistant query",
    `Asked in ${parsed.data.language.toUpperCase()} (${mode === "live_ai_gemini" ? "Live AI" : "Local educational mode"}).`
  );
  writeDb(db);

  return NextResponse.json({
    userMessage,
    assistantMessage,
    providerConfigured: Boolean(getGeminiConfig().apiKey),
  });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  db.chatMessages = db.chatMessages.filter((m) => m.userId !== user.id);
  logActivity(db, user.id, "Conversation cleared", "Cleared Bhasha Assistant chat history.");
  writeDb(db);
  return NextResponse.json({ ok: true });
}
