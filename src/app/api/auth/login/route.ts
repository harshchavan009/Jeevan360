import { NextResponse } from "next/server";
import { setSessionCookie, toPublicUser } from "@/lib/auth";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  peekRateLimit,
} from "@/lib/rate-limit";
import { logActivity, readDb, verifyPassword, writeDb } from "@/lib/server-store";
import { z } from "zod";

const enhancedLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").transform((v) => v.toLowerCase()),
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = enhancedLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid credentials format." },
      { status: 400 }
    );
  }

  const emailLower = parsed.data.email;
  const ip = getClientIp(request);
  const rlKey = `auth:login:fail:${ip}:${emailLower}`;

  // Rate limit only FAILED attempts keyed by IP + email (5 failures per 10 min)
  const peek = peekRateLimit(rlKey, 5, 10 * 60_000);
  if (!peek.allowed) {
    const mins = Math.max(1, Math.ceil(peek.resetAfterSeconds / 60));
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` },
      { status: 429, headers: { "Retry-After": String(peek.resetAfterSeconds) } }
    );
  }

  const db = readDb();
  const user = db.users.find((u) => u.email.trim().toLowerCase() === emailLower);

  if (!user) {
    checkRateLimit(rlKey, 5, 10 * 60_000);
    console.info("[auth:login] rejected: unknown_email");
    return NextResponse.json(
      { error: "Incorrect email or password." },
      { status: 401 }
    );
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    checkRateLimit(rlKey, 5, 10 * 60_000);
    console.info("[auth:login] rejected: bad_password");
    return NextResponse.json(
      { error: "Incorrect email or password." },
      { status: 401 }
    );
  }

  // Successful login clears failed-attempt counter immediately
  clearRateLimit(rlKey);

  const userAgent = request.headers.get("user-agent") ?? "Browser";
  await setSessionCookie(user, {
    rememberMe: parsed.data.rememberMe,
    userAgent,
  });

  const dbAfter = readDb();
  logActivity(dbAfter, user.id, "Signed in", "Started a new authenticated session.");
  writeDb(dbAfter);

  return NextResponse.json({ user: toPublicUser(user) });
}
