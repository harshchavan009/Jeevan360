import { NextResponse } from "next/server";
import { getActiveSessionPayload, getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";

export async function GET() {
  const user = await getSessionUser();
  const current = await getActiveSessionPayload();
  if (!user || !current) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const now = Date.now();
  const sessions = db.sessions
    .filter((s) => s.userId === user.id && new Date(s.expiresAt).getTime() > now)
    .map((s) => ({
      id: s.id,
      userAgent: s.userAgent,
      rememberMe: s.rememberMe,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isCurrent: s.id === current.sessionId,
    }));

  return NextResponse.json({ sessions });
}

export async function DELETE() {
  const user = await getSessionUser();
  const current = await getActiveSessionPayload();
  if (!user || !current) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const before = db.sessions.length;
  db.sessions = db.sessions.filter(
    (s) => s.userId !== user.id || s.id === current.sessionId
  );
  const removed = before - db.sessions.length;
  writeDb(db);

  return NextResponse.json({ ok: true, removed });
}
