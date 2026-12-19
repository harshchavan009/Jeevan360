import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { logActivity, readDb, writeDb } from "@/lib/server-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const row = db.assessments.find((a) => a.id === id && a.userId === user.id);
  if (!row) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  return NextResponse.json({ assessment: row });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const target = db.assessments.find((a) => a.id === id && a.userId === user.id);
  if (!target) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  db.assessments = db.assessments.filter((a) => !(a.id === id && a.userId === user.id));
  logActivity(db, user.id, "Assessment deleted", `Removed "${target.label}".`);
  writeDb(db);

  return NextResponse.json({ ok: true });
}
