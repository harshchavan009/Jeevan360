import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logActivity, readDb, writeDb } from "@/lib/server-store";

const callbackSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  preferredTime: z.enum(["morning", "afternoon", "evening"]),
  topic: z.string().trim().min(3).max(120),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: "Please tick consent before submitting." }),
  }),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`callback:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = callbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }

  const user = await getSessionUser();
  const db = readDb();
  const record = {
    id: crypto.randomUUID(),
    userId: user?.id ?? null,
    name: parsed.data.name,
    phone: parsed.data.phone,
    preferredTime: parsed.data.preferredTime,
    topic: parsed.data.topic,
    consentGiven: true,
    status: "stored_prototype" as const,
    createdAt: new Date().toISOString(),
  };
  db.callbackLeads.push(record);
  if (user) {
    logActivity(db, user.id, "Callback request saved", `Saved consented lead for "${record.topic}".`);
  }
  writeDb(db);

  return NextResponse.json(
    {
      ok: true,
      id: record.id,
      message:
        "Your consented request is stored in the local database. In this prototype, requests are not forwarded to an external insurer or advisor.",
    },
    { status: 201 }
  );
}
