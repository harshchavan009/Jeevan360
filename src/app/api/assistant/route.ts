import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getServerEnv } from "@/lib/env";
import { answerWithLocalRag, type SupportedLanguage } from "@/lib/knowledge-base";
import { checkRateLimit } from "@/lib/rate-limit";
import { logActivity, readDb, writeDb } from "@/lib/server-store";
import { assistantRequestSchema } from "@/lib/validation";

async function tryGeminiAnswer(
  question: string,
  language: SupportedLanguage,
  history: { role: string; content: string }[]
): Promise<string | null> {
  const apiKey = getServerEnv().GEMINI_API_KEY;
  if (!apiKey) return null;

  const langName =
    language === "hi" ? "Hindi (Devanagari)" : language === "gu" ? "Gujarati" : "plain English";

  const systemInstruction = [
    "You are Bhasha Assistant, an educational life insurance literacy helper inside JEEVAN360.",
    `Respond in ${langName}.`,
    "Do not invent specific SBI Life policy premiums, brochures, or plan terms.",
    "Do not give personalised or regulated financial advice. Always remind users to verify with official policy documents and IRDAI-licensed advisors.",
    "Keep answers concise, factual, and easy for a first-time Indian buyer to understand. Do not use em dashes.",
  ].join(" ");

  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts: [{ text: question }] },
  ];

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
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
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const messages = db.chatMessages
    .filter((m) => m.userId === user.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return NextResponse.json({
    messages,
    providerConfigured: Boolean(getServerEnv().GEMINI_API_KEY),
  });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  // Rate limit AI endpoint strictly per authenticated user
  const rl = checkRateLimit(`assistant:${user.id}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit reached for Bhasha Assistant. Please wait a few seconds before asking again." },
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

  // Prefer server-side LLM only if configured, grounded with local knowledge references
  const ragFallback = answerWithLocalRag(parsed.data.question, parsed.data.language);
  let assistantText = ragFallback.reply;
  let mode: string = ragFallback.mode;
  let sources = ragFallback.sources;

  if (!ragFallback.refused && getServerEnv().GEMINI_API_KEY) {
    const llmReply = await tryGeminiAnswer(
      parsed.data.question,
      parsed.data.language,
      priorHistory
    );
    if (llmReply) {
      assistantText = llmReply;
      mode = "gemini_server_side";
      sources = [
        ...ragFallback.sources,
        { title: "AI response (educational only; verify against policy contract)", url: "/terms" },
      ];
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
    createdAt: new Date(Date.now() + 1).toISOString(),
  };

  db.chatMessages.push(userMessage, assistantMessage);
  logActivity(
    db,
    user.id,
    "Bhasha Assistant query",
    `Asked a question in ${parsed.data.language.toUpperCase()} (${mode === "local_rag_fallback" ? "local RAG fallback" : "LLM"}).`
  );
  writeDb(db);

  return NextResponse.json({
    userMessage,
    assistantMessage,
    providerConfigured: Boolean(getServerEnv().GEMINI_API_KEY),
  });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  db.chatMessages = db.chatMessages.filter((m) => m.userId !== user.id);
  logActivity(db, user.id, "Conversation cleared", "Cleared Bhasha Assistant chat history.");
  writeDb(db);

  return NextResponse.json({ ok: true });
}
