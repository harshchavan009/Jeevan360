import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";
import { languageSchema } from "@/lib/validation";

const createSchema = z.object({
  title: z.string().trim().min(1).max(80).default("New conversation"),
  language: languageSchema.default("en"),
});

const renameSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(80),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const conversations = db.conversations
    .filter((c) => c.userId === user.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return NextResponse.json({ conversations });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {}
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });

  const now = new Date().toISOString();
  const conv = {
    id: crypto.randomUUID(),
    userId: user.id,
    title: parsed.data.title,
    language: parsed.data.language,
    createdAt: now,
    updatedAt: now,
  };
  const db = readDb();
  db.conversations.unshift(conv);
  writeDb(db);
  return NextResponse.json({ conversation: conv }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = renameSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid rename payload." }, { status: 400 });

  const db = readDb();
  const target = db.conversations.find((c) => c.id === parsed.data.id && c.userId === user.id);
  if (!target) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  target.title = parsed.data.title;
  target.updatedAt = new Date().toISOString();
  writeDb(db);
  return NextResponse.json({ conversation: target });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing conversation id." }, { status: 400 });

  const db = readDb();
  db.conversations = db.conversations.filter((c) => !(c.id === id && c.userId === user.id));
  db.chatMessages = db.chatMessages.filter((m) => !(m.conversationId === id && m.userId === user.id));
  writeDb(db);
  return NextResponse.json({ ok: true });
}
