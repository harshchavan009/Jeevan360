import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { setSessionCookie, toPublicUser } from "@/lib/auth";
import { toTitleCaseName } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { hashPassword, logActivity, readDb, writeDb } from "@/lib/server-store";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rl.resetAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const emailLower = parsed.data.email.trim().toLowerCase();
  const db = readDb();

  if (db.users.some((u) => u.email.trim().toLowerCase() === emailLower)) {
    return NextResponse.json(
      { error: "An account with this email already exists. Try signing in." },
      { status: 409 }
    );
  }

  const newUser = {
    id: crypto.randomUUID(),
    fullName: toTitleCaseName(parsed.data.fullName),
    email: emailLower,
    passwordHash: hashPassword(parsed.data.password),
    preferredLanguage: parsed.data.preferredLanguage,
    isDemoPersona: false,
    onboardingCompleted: false,
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  logActivity(db, newUser.id, "Account created", "Joined JEEVAN360 workspace.");
  writeDb(db);

  await setSessionCookie(newUser, {
    rememberMe: true,
    userAgent: request.headers.get("user-agent") ?? "Browser",
  });
  return NextResponse.json({ user: toPublicUser(newUser) }, { status: 201 });
}
