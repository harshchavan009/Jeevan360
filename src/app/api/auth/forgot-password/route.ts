import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { readDb, writeDb } from "@/lib/server-store";
import { forgotPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:forgot:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." },
      { status: 400 }
    );
  }

  const db = readDb();
  const emailLower = parsed.data.email.toLowerCase();
  const now = Date.now();

  // Always respond identically to avoid account enumeration.
  if (db.users.some((u) => u.email === emailLower)) {
    db.passwordResets.push({
      id: crypto.randomUUID(),
      email: emailLower,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 1000 * 60 * 30).toISOString(),
    });
    writeDb(db);
  }

  return NextResponse.json({
    ok: true,
    message: isDemoMode()
      ? "If an account exists for that email, a reset request was recorded locally. In DEMO_MODE, outbound email delivery is disabled; connect Supabase Auth + SMTP for real email links."
      : "If an account exists for that email, a password reset link has been sent.",
  });
}
