import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isDemoMode } from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { hashPassword, readDb, writeDb } from "@/lib/server-store";
import { forgotPasswordSchema } from "@/lib/validation";

const resetSchema = z.object({
  token: z.string().min(10),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72)
    .regex(/[A-Za-z]/, "Include at least one letter.")
    .regex(/\d/, "Include at least one number."),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:forgot:${ip}`, 8, 60_000);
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
  const emailLower = parsed.data.email.trim().toLowerCase();
  const exists = db.users.some((u) => u.email.trim().toLowerCase() === emailLower);

  let devToken: string | undefined;
  if (exists) {
    const token = crypto.randomBytes(16).toString("hex");
    db.passwordResets.push({
      id: crypto.randomUUID(),
      token,
      email: emailLower,
      used: false,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 30).toISOString(),
    });
    writeDb(db);
    if (isDemoMode()) devToken = token;
  }

  return NextResponse.json({
    ok: true,
    devToken,
    message: isDemoMode()
      ? exists
        ? "Local demo reset token generated below (email delivery is disabled in local demo mode)."
        : "If an account exists for that email, a reset request has been recorded."
      : "If an account exists for that email, a password reset link has been sent.",
  });
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid reset input." },
      { status: 400 }
    );
  }

  const db = readDb();
  const resetRow = db.passwordResets.find(
    (r) => r.token === parsed.data.token && !r.used && new Date(r.expiresAt).getTime() > Date.now()
  );
  if (!resetRow) {
    return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
  }

  const user = db.users.find((u) => u.email.trim().toLowerCase() === resetRow.email);
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  user.passwordHash = hashPassword(parsed.data.newPassword);
  resetRow.used = true;
  writeDb(db);

  return NextResponse.json({ ok: true, message: "Password updated. You can sign in now." });
}
