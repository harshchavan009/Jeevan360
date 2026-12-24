import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { logActivity, readDb, writeDb } from "@/lib/server-store";

const ticketSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  subject: z.string().trim().min(3, "Enter a brief subject.").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(1500),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const tickets = db.supportTickets
    .filter((t) => t.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ tickets });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`support:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many support requests. Please try again in a minute." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check all required fields." },
      { status: 400 }
    );
  }

  const user = await getSessionUser();
  const db = readDb();
  const ticket = {
    id: crypto.randomUUID(),
    userId: user?.id ?? null,
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: "open" as const,
    createdAt: new Date().toISOString(),
  };
  db.supportTickets.unshift(ticket);
  if (user) logActivity(db, user.id, "Support ticket submitted", `Opened ticket "${ticket.subject}".`);
  writeDb(db);

  return NextResponse.json(
    {
      ok: true,
      ticket,
      message: "Support request recorded in the prototype database. Reference ID saved in your ticket list.",
    },
    { status: 201 }
  );
}
