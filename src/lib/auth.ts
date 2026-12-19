import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getSessionSecret, isDemoMode } from "./env";
import { readDb, type StoredUser } from "./server-store";
import type { SupportedLanguage } from "./knowledge-base";

export const SESSION_COOKIE_NAME = "jeevan360_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  exp: number;
}

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  preferredLanguage: SupportedLanguage;
  isDemoPersona: boolean;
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

export function createSessionToken(user: Pick<StoredUser, "id" | "email">): string {
  const payload: SessionPayload = {
    userId: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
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
    fullName: user.fullName,
    email: user.email,
    preferredLanguage: user.preferredLanguage,
    isDemoPersona: user.isDemoPersona,
    createdAt: user.createdAt,
  };
}

export async function getSessionUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = readDb();
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) return null;
  return toPublicUser(user);
}

export async function setSessionCookie(user: Pick<StoredUser, "id" | "email">): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken(user);
  const isHttps = process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false;
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isHttps || (process.env.NODE_ENV === "production" && !isDemoMode()),
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Generates a short-lived signed download URL token bound to fileId + ownerId + purpose.
 */
export function createSignedFileToken(params: {
  kind: "vault" | "decoded";
  fileId: string;
  userId: string;
  ttlSeconds?: number;
}): string {
  const ttl = params.ttlSeconds ?? 300; // 5 minutes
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
