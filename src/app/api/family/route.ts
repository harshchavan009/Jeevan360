import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { logActivity, readDb, writeDb } from "@/lib/server-store";

const memberSchema = z.object({
  name: z.string().trim().min(2).max(80),
  relationship: z.enum(["spouse", "child", "parent", "sibling", "other"]),
  age: z.coerce.number().int().min(0).max(110),
  isDependent: z.boolean().default(true),
  isNominee: z.boolean().default(false),
  nomineeSharePct: z.coerce.number().min(0).max(100).default(0),
  phone: z.string().trim().max(24).optional().default(""),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const members = db.familyMembers.filter((m) => m.userId === user.id);
  return NextResponse.json({ members });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = memberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid member details." }, { status: 400 });
  }

  const record = {
    id: crypto.randomUUID(),
    userId: user.id,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.familyMembers.push(record);
  logActivity(
    db,
    user.id,
    parsed.data.isNominee ? "Nominee added" : "Family member added",
    `Added ${record.name} (${record.relationship}).`
  );
  writeDb(db);
  return NextResponse.json({ member: record }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing member id." }, { status: 400 });

  const db = readDb();
  db.familyMembers = db.familyMembers.filter((m) => !(m.id === id && m.userId === user.id));
  logActivity(db, user.id, "Family record removed", "Deleted a family member/nominee entry.");
  writeDb(db);
  return NextResponse.json({ ok: true });
}
