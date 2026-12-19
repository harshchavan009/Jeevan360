import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { calculateProtectionGap } from "@/lib/calculations";
import { logActivity, pushNotification, readDb, writeDb } from "@/lib/server-store";
import { createAssessmentSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const rows = db.assessments
    .filter((a) => a.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ assessments: rows });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = createAssessmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid assessment input.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const breakdown = calculateProtectionGap(parsed.data.inputs);
  const record = {
    id: crypto.randomUUID(),
    userId: user.id, // Always derived from verified session, never from client body
    label: parsed.data.label,
    inputs: parsed.data.inputs,
    breakdown,
    notes: parsed.data.notes ?? "",
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.assessments.push(record);
  db.plannerDrafts = db.plannerDrafts.filter((d) => d.userId !== user.id);
  pushNotification(
    db,
    user.id,
    "assessment",
    "Assessment saved",
    `"${record.label}" saved with estimated gap of INR ${breakdown.protectionGap.toLocaleString("en-IN")}.`,
    "/app/reports"
  );
  logActivity(
    db,
    user.id,
    "Assessment saved",
    `Saved "${record.label}" (estimated gap: INR ${breakdown.protectionGap.toLocaleString("en-IN")}).`
  );
  writeDb(db);

  return NextResponse.json({ assessment: record }, { status: 201 });
}
