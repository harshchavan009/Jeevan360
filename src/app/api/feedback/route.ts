import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";

const feedbackSchema = z.object({
  messageId: z.string().min(1),
  vote: z.enum(["up", "down"]),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid feedback." }, { status: 400 });

  const db = readDb();
  const msg = db.chatMessages.find((m) => m.id === parsed.data.messageId && m.userId === user.id);
  if (!msg) return NextResponse.json({ error: "Message not found." }, { status: 404 });
  msg.feedback = parsed.data.vote;
  writeDb(db);
  return NextResponse.json({ ok: true, vote: msg.feedback });
}
