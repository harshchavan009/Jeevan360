import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { answerWithLocalRag } from "@/lib/knowledge-base";
import { getLlmConfig } from "@/lib/llm/config";
import { generateGroundedAnswer } from "@/lib/llm/provider";
import { retrieveTopChunks } from "@/lib/rag";
import { checkRateLimit } from "@/lib/rate-limit";
import { logActivity, readDb, writeDb } from "@/lib/server-store";
import { assistantRequestSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  const messages = db.chatMessages
    .filter((m) => m.userId === user.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return NextResponse.json({
    messages,
    providerConfigured: getLlmConfig().configured,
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

  const ragFallback = answerWithLocalRag(parsed.data.question, parsed.data.language);
  const retrievedChunks = retrieveTopChunks(parsed.data.question, parsed.data.language, 4);

  let assistantText = ragFallback.reply;
  let mode: string = ragFallback.mode;
  const sources =
    retrievedChunks.length > 0 && !ragFallback.refused
      ? retrievedChunks.slice(0, 3).map((c) => ({ title: c.title, url: c.url }))
      : ragFallback.sources;

  if (!ragFallback.refused) {
    const llmResult = await generateGroundedAnswer({
      question: parsed.data.question,
      language: parsed.data.language,
      history: priorHistory,
      contextChunks: retrievedChunks,
    });
    if (llmResult.text) {
      assistantText = llmResult.text;
      mode = llmResult.mode;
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
    `Asked in ${parsed.data.language.toUpperCase()} (${mode === "local_rag_fallback" ? "Local educational mode" : "Live AI"}).`
  );
  writeDb(db);

  return NextResponse.json({
    userMessage,
    assistantMessage,
    providerConfigured: getLlmConfig().configured,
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
