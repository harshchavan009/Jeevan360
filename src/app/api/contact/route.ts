import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readDb, writeDb } from "@/lib/server-store";
import { contactSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check all required fields." },
      { status: 400 }
    );
  }

  const db = readDb();
  const record = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    topic: parsed.data.topic,
    message: parsed.data.message,
    createdAt: new Date().toISOString(),
  };
  db.contactMessages.push(record);
  writeDb(db);

  return NextResponse.json(
    {
      ok: true,
      id: record.id,
      message: "Your message was received and saved by the JEEVAN360 backend.",
    },
    { status: 201 }
  );
}
