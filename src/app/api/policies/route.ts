import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { logActivity, pushNotification, readDb, writeDb } from "@/lib/server-store";

const policySchema = z.object({
  insurerName: z.string().trim().min(2).max(80),
  policyType: z.enum(["term", "endowment", "ulip", "whole_life", "group_term", "other"]),
  policyNumberLast4: z.string().trim().max(8).optional().default(""),
  sumAssured: z.coerce.number().min(0).max(1_000_000_000),
  annualPremium: z.coerce.number().min(0).max(100_000_000),
  frequency: z.enum(["yearly", "half_yearly", "quarterly", "monthly"]).default("yearly"),
  nextDueDate: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD."),
  termYears: z.coerce.number().int().min(1).max(60),
  status: z.enum(["active", "lapsed", "matured"]).default("active"),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const policies = (db.policies ?? []).filter((p) => p.userId === user.id);
  const totalActiveCover = policies
    .filter((p) => p.status === "active")
    .reduce((sum, p) => sum + p.sumAssured, 0);
  return NextResponse.json({ policies, totalActiveCover });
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
  const parsed = policySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid policy." }, { status: 400 });
  }

  const record = {
    id: crypto.randomUUID(),
    userId: user.id,
    ...parsed.data,
    nextDueDate: parsed.data.nextDueDate || null,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.policies = db.policies ?? [];
  db.policies.unshift(record);
  logActivity(db, user.id, "Policy added", `Added ${record.insurerName} (${record.policyType}).`);
  if (record.nextDueDate) {
    pushNotification(
      db,
      user.id,
      "renewal",
      "Premium due date tracked",
      `${record.insurerName} due on ${record.nextDueDate}.`,
      "/app/policies"
    );
  }
  writeDb(db);
  return NextResponse.json({ policy: record }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing policy id." }, { status: 400 });
  const db = readDb();
  db.policies = (db.policies ?? []).filter((p) => !(p.id === id && p.userId === user.id));
  logActivity(db, user.id, "Policy removed", "Removed a policy from My Policies tracker.");
  writeDb(db);
  return NextResponse.json({ ok: true });
}
