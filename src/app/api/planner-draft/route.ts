import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";
import { protectionInputsSchema } from "@/lib/validation";
import { z } from "zod";

const draftSchema = z.object({
  step: z.coerce.number().int().min(1).max(6),
  label: z.string().max(80).default(""),
  notes: z.string().max(500).default(""),
  inputs: protectionInputsSchema,
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const draft = db.plannerDrafts.find((d) => d.userId === user.id) ?? null;
  return NextResponse.json({ draft });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = draftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draft payload." }, { status: 400 });
  }

  const db = readDb();
  const idx = db.plannerDrafts.findIndex((d) => d.userId === user.id);
  const record = {
    userId: user.id,
    step: parsed.data.step,
    label: parsed.data.label,
    notes: parsed.data.notes,
    inputs: parsed.data.inputs,
    updatedAt: new Date().toISOString(),
  };
  if (idx >= 0) db.plannerDrafts[idx] = record;
  else db.plannerDrafts.push(record);
  writeDb(db);

  return NextResponse.json({ draft: record });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  db.plannerDrafts = db.plannerDrafts.filter((d) => d.userId !== user.id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
