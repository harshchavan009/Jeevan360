import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSessionSecret, isDemoMode } from "./env";
import { toTitleCaseName } from "./format";
import { readDb, writeDb, type StoredUser } from "./server-store";
import type { SupportedLanguage } from "./knowledge-base";

export const SESSION_COOKIE_NAME = "jeevan360_session";
const SHORT_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const REMEMBER_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionPayload {
  userId: string;
  email: string;
  sessionId: string;
  exp: number;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  preferredLanguage: SupportedLanguage;
  isDemoPersona: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

function sign(data: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createSessionToken(
  user: Pick<StoredUser, "id" | "email">,
  sessionId: string,
  ttlSeconds: number
): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    sessionId,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded);
  if (!safeEqual(providedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.userId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    fullName: toTitleCaseName(user.fullName),
    email: user.email,
    preferredLanguage: user.preferredLanguage,
    isDemoPersona: user.isDemoPersona,
    onboardingCompleted: Boolean(user.onboardingCompleted),
    createdAt: user.createdAt,
  };
}

export async function getActiveSessionPayload(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  // If sessionId is present, confirm it hasn't been revoked in the persistent DB
  if (payload.sessionId) {
    const db = readDb();
    const record = db.sessions.find((s) => s.id === payload.sessionId && s.userId === payload.userId);
    if (!record) return null;
    if (new Date(record.expiresAt).getTime() < Date.now()) return null;
  }
  return payload;
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const payload = await getActiveSessionPayload();
  if (!payload) return null;

  const db = readDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;
  return toPublicUser(user);
}

export async function setSessionCookie(
  user: Pick<StoredUser, "id" | "email">,
  options?: { rememberMe?: boolean; userAgent?: string }
): Promise<string> {
  const rememberMe = Boolean(options?.rememberMe);
  const ttlSeconds = rememberMe ? REMEMBER_TTL_SECONDS : SHORT_TTL_SECONDS;
  const sessionId = crypto.randomUUID();
  const now = Date.now();

  const db = readDb();
  db.sessions.unshift({
    id: sessionId,
    userId: user.id,
    userAgent: (options?.userAgent ?? "Browser").slice(0, 120),
    rememberMe,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(now + ttlSeconds * 1000).toISOString(),
  });
  // Prune expired sessions and keep latest 10 per user
  const userSessions = db.sessions.filter(
    (s) => s.userId === user.id && new Date(s.expiresAt).getTime() > now
  );
  const keepIds = new Set(userSessions.slice(0, 10).map((s) => s.id));
  db.sessions = db.sessions.filter((s) => s.userId !== user.id || keepIds.has(s.id));
  writeDb(db);

  const cookieStore = await cookies();
  const token = createSessionToken(user, sessionId, ttlSeconds);
  const isHttps = process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false;
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps || (process.env.NODE_ENV === "production" && !isDemoMode()),
    maxAge: ttlSeconds,
  });

  return sessionId;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (payload?.sessionId) {
    const db = readDb();
    db.sessions = db.sessions.filter((s) => s.id !== payload.sessionId);
    writeDb(db);
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function createSignedFileToken(params: {
  kind: "vault" | "decoded";
  fileId: string;
  userId: string;
  ttlSeconds?: number;
}): string {
  const ttl = params.ttlSeconds ?? 300;
  const payload = {
    kind: params.kind,
    fileId: params.fileId,
    userId: params.userId,
    exp: Math.floor(Date.now() / 1000) + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifySignedFileToken(
  token: string
): { kind: "vault" | "decoded"; fileId: string; userId: string; exp: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;
  if (!safeEqual(providedSig, sign(encoded))) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      kind: "vault" | "decoded";
      fileId: string;
      userId: string;
      exp: number;
    };
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (!payload.fileId || !payload.userId) return null;
    return payload;
  } catch {
    return null;
  }
}
