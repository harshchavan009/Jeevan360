import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { simulateRunway } from "@/lib/calculations";
import { logActivity, readDb, writeDb } from "@/lib/server-store";

const createSimSchema = z.object({
  label: z.string().trim().min(2).max(80),
  preset: z.string().max(50).default("primary_earner_unavailable"),
  assessmentId: z.string().nullable().default(null),
  scenarioACover: z.coerce.number().min(0).max(1_000_000_000),
  scenarioBCover: z.coerce.number().min(0).max(1_000_000_000),
  savings: z.coerce.number().min(0).max(1_000_000_000),
  liabilities: z.coerce.number().min(0).max(1_000_000_000),
  monthlyExpense: z.coerce.number().min(0).max(50_000_000),
  inflationPct: z.coerce.number().min(0).max(20),
  returnPct: z.coerce.number().min(0).max(20),
  horizonYears: z.coerce.number().int().min(1).max(40),
  otherAnnualSupport: z.coerce.number().min(0).max(100_000_000).default(0),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const simulations = db.simulations
    .filter((s) => s.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ simulations });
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
  const parsed = createSimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid simulation." }, { status: 400 });
  }

  const d = parsed.data;
  const simA = simulateRunway({
    label: "A",
    startingCorpus: d.savings + d.scenarioACover,
    liabilitiesToClear: d.liabilities,
    monthlyExpense: d.monthlyExpense,
    inflationRatePct: d.inflationPct,
    expectedReturnPct: d.returnPct,
    horizonYears: d.horizonYears,
    otherAnnualSupport: d.otherAnnualSupport,
  });
  const simB = simulateRunway({
    label: "B",
    startingCorpus: d.savings + d.scenarioBCover,
    liabilitiesToClear: d.liabilities,
    monthlyExpense: d.monthlyExpense,
    inflationRatePct: d.inflationPct,
    expectedReturnPct: d.returnPct,
    horizonYears: d.horizonYears,
    otherAnnualSupport: d.otherAnnualSupport,
  });

  const record = {
    id: crypto.randomUUID(),
    userId: user.id,
    ...d,
    runwayAYears: simA.runwayYears,
    runwayBYears: simB.runwayYears,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.simulations.unshift(record);
  logActivity(db, user.id, "Simulation saved", `Saved "${record.label}" (${record.preset}).`);
  writeDb(db);

  return NextResponse.json({ simulation: record }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing simulation id." }, { status: 400 });

  const db = readDb();
  db.simulations = db.simulations.filter((s) => !(s.id === id && s.userId === user.id));
  writeDb(db);
  return NextResponse.json({ ok: true });
}
