import { NextResponse } from "next/server";
import { z } from "zod";
import { clearSessionCookie, getSessionUser, toPublicUser } from "@/lib/auth";
import {
  DEFAULT_NOTIFICATION_PREFS,
  deletePrivateFile,
  hashPassword,
  logActivity,
  readDb,
  verifyPassword,
  writeDb,
} from "@/lib/server-store";
import { languageSchema } from "@/lib/validation";

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  preferredLanguage: languageSchema.optional(),
  notificationPrefs: z
    .object({
      renewalReminders: z.boolean(),
      assessmentSaved: z.boolean(),
      policyDecoded: z.boolean(),
      nomineeReview: z.boolean(),
    })
    .optional(),
  consentPrefs: z
    .object({
      essential: z.literal(true),
      preferences: z.boolean(),
    })
    .optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(72)
    .regex(/[A-Za-z]/, "Include at least one letter.")
    .regex(/\d/, "Include at least one number."),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const full = db.users.find((u) => u.id === user.id);
  if (!full) return NextResponse.json({ error: "User not found." }, { status: 404 });
  return NextResponse.json({
    user: toPublicUser(full),
    notificationPrefs: full.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS,
    consentPrefs: full.consentPrefs ?? { essential: true, preferences: true, updatedAt: full.createdAt },
    onboardingCompleted: Boolean(full.onboardingCompleted),
  });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid settings." }, { status: 400 });
  }

  const db = readDb();
  const target = db.users.find((u) => u.id === user.id);
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  if (parsed.data.fullName) target.fullName = parsed.data.fullName;
  if (parsed.data.preferredLanguage) target.preferredLanguage = parsed.data.preferredLanguage;
  if (parsed.data.notificationPrefs) target.notificationPrefs = parsed.data.notificationPrefs;
  if (parsed.data.consentPrefs) {
    target.consentPrefs = {
      ...parsed.data.consentPrefs,
      updatedAt: new Date().toISOString(),
    };
  }

  logActivity(db, user.id, "Settings updated", "Updated profile, privacy, or notification preferences.");
  writeDb(db);

  return NextResponse.json({
    user: toPublicUser(target),
    notificationPrefs: target.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS,
    consentPrefs: target.consentPrefs,
  });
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
  const parsed = passwordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid password." }, { status: 400 });
  }

  const db = readDb();
  const target = db.users.find((u) => u.id === user.id);
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });

  if (!verifyPassword(parsed.data.currentPassword, target.passwordHash)) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }

  target.passwordHash = hashPassword(parsed.data.newPassword);
  logActivity(db, user.id, "Password changed", "Updated account password.");
  writeDb(db);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  db.vaultDocuments.filter((d) => d.userId === user.id).forEach((d) => deletePrivateFile(d.storageKey));
  db.decodedPolicies.filter((d) => d.userId === user.id).forEach((d) => deletePrivateFile(d.storageKey));

  db.users = db.users.filter((u) => u.id !== user.id);
  db.assessments = db.assessments.filter((a) => a.userId !== user.id);
  db.plannerDrafts = db.plannerDrafts.filter((d) => d.userId !== user.id);
  db.simulations = db.simulations.filter((s) => s.userId !== user.id);
  db.vaultDocuments = db.vaultDocuments.filter((d) => d.userId !== user.id);
  db.familyMembers = db.familyMembers.filter((m) => m.userId !== user.id);
  db.decodedPolicies = db.decodedPolicies.filter((p) => p.userId !== user.id);
  db.conversations = db.conversations.filter((c) => c.userId !== user.id);
  db.chatMessages = db.chatMessages.filter((m) => m.userId !== user.id);
  db.notifications = db.notifications.filter((n) => n.userId !== user.id);
  db.activity = db.activity.filter((e) => e.userId !== user.id);
  db.sessions = db.sessions.filter((s) => s.userId !== user.id);
  db.supportTickets = db.supportTickets.filter((t) => t.userId !== user.id);
  delete db.bookmarks[user.id];

  writeDb(db);
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
