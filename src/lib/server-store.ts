import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ProtectionBreakdown, ProtectionInputs } from "./calculations";
import type { SupportedLanguage } from "./knowledge-base";
import type { DecodedPolicyResult } from "./pdf-tools";

export interface NotificationPrefs {
  renewalReminders: boolean;
  assessmentSaved: boolean;
  policyDecoded: boolean;
  nomineeReview: boolean;
}

export interface ConsentPrefs {
  essential: true;
  preferences: boolean;
  updatedAt: string;
}

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  preferredLanguage: SupportedLanguage;
  isDemoPersona: boolean;
  onboardingCompleted?: boolean;
  notificationPrefs?: NotificationPrefs;
  consentPrefs?: ConsentPrefs;
  createdAt: string;
}

export interface StoredAssessment {
  id: string;
  userId: string;
  label: string;
  inputs: ProtectionInputs;
  breakdown: ProtectionBreakdown;
  notes: string;
  isDemo: boolean;
  createdAt: string;
}

export interface StoredPlannerDraft {
  userId: string;
  step: number;
  label: string;
  notes: string;
  inputs: ProtectionInputs;
  updatedAt: string;
}

export interface StoredSimulation {
  id: string;
  userId: string;
  label: string;
  preset: string;
  assessmentId: string | null;
  scenarioACover: number;
  scenarioBCover: number;
  savings: number;
  liabilities: number;
  monthlyExpense: number;
  inflationPct: number;
  returnPct: number;
  horizonYears: number;
  otherAnnualSupport: number;
  runwayAYears: number;
  runwayBYears: number;
  createdAt: string;
}

export interface StoredVaultDocument {
  id: string;
  userId: string;
  title: string;
  category: "life_policy" | "health_policy" | "nominee_id" | "loan_schedule" | "other";
  insurerOrIssuer: string;
  policyNumberLast4: string;
  renewalDate: string | null;
  notes: string;
  fileName: string;
  fileSizeBytes: number;
  storageKey: string;
  mimeType: string;
  isDemo: boolean;
  createdAt: string;
}

export interface StoredFamilyMember {
  id: string;
  userId: string;
  name: string;
  relationship: "spouse" | "child" | "parent" | "sibling" | "other";
  age: number;
  isDependent: boolean;
  isNominee: boolean;
  nomineeSharePct: number;
  phone: string;
  createdAt: string;
}

export interface StoredDecodedPolicy {
  id: string;
  userId: string;
  fileName: string;
  fileSizeBytes: number;
  storageKey: string;
  result: DecodedPolicyResult;
  isDemo: boolean;
  createdAt: string;
}

export interface StoredConversation {
  id: string;
  userId: string;
  title: string;
  language: SupportedLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface StoredChatMessage {
  id: string;
  userId: string;
  conversationId?: string;
  role: "user" | "assistant";
  language: SupportedLanguage;
  content: string;
  sources: { title: string; url: string }[];
  mode: string;
  feedback?: "up" | "down" | null;
  createdAt: string;
}

export interface StoredNotification {
  id: string;
  userId: string;
  kind: "renewal" | "assessment" | "decoder" | "nominee" | "system";
  title: string;
  message: string;
  href: string;
  read: boolean;
  createdAt: string;
}

export interface StoredActivityEvent {
  id: string;
  userId: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface StoredContactMessage {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface StoredCallbackLead {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  preferredTime: string;
  topic: string;
  consentGiven: boolean;
  status: "stored_prototype";
  createdAt: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  userAgent: string;
  rememberMe: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface StoredSupportTicket {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open";
  createdAt: string;
}

export interface StoredPasswordReset {
  id: string;
  token: string;
  email: string;
  used: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface StoredPolicy {
  id: string;
  userId: string;
  insurerName: string;
  policyType: "term" | "endowment" | "ulip" | "whole_life" | "group_term" | "other";
  policyNumberLast4: string;
  sumAssured: number;
  annualPremium: number;
  frequency: "yearly" | "half_yearly" | "quarterly" | "monthly";
  nextDueDate: string | null;
  termYears: number;
  status: "active" | "lapsed" | "matured";
  createdAt: string;
}

export interface LocalDbSchema {
  users: StoredUser[];
  policies: StoredPolicy[];
  assessments: StoredAssessment[];
  plannerDrafts: StoredPlannerDraft[];
  simulations: StoredSimulation[];
  vaultDocuments: StoredVaultDocument[];
  familyMembers: StoredFamilyMember[];
  decodedPolicies: StoredDecodedPolicy[];
  conversations: StoredConversation[];
  chatMessages: StoredChatMessage[];
  bookmarks: Record<string, string[]>;
  notifications: StoredNotification[];
  activity: StoredActivityEvent[];
  contactMessages: StoredContactMessage[];
  callbackLeads: StoredCallbackLead[];
  passwordResets: StoredPasswordReset[];
  sessions: StoredSession[];
  supportTickets: StoredSupportTicket[];
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  renewalReminders: true,
  assessmentSaved: true,
  policyDecoded: true,
  nomineeReview: true,
};

const DATA_DIR = path.join(process.cwd(), ".data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "jeevan360-db.json");

function emptyDb(): LocalDbSchema {
  return {
    users: [],
    policies: [],
    assessments: [],
    plannerDrafts: [],
    simulations: [],
    vaultDocuments: [],
    familyMembers: [],
    decodedPolicies: [],
    conversations: [],
    chatMessages: [],
    bookmarks: {},
    notifications: [],
    activity: [],
    contactMessages: [],
    callbackLeads: [],
    passwordResets: [],
    sessions: [],
    supportTickets: [],
  };
}

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function readDb(): LocalDbSchema {
  ensureDirs();
  if (!fs.existsSync(DB_PATH)) {
    const initial = emptyDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    return {
      ...emptyDb(),
      ...parsed,
    };
  } catch {
    return emptyDb();
  }
}

export function writeDb(db: LocalDbSchema): void {
  ensureDirs();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function savePrivateFile(storageKey: string, buffer: Buffer): void {
  ensureDirs();
  const safeName = path.basename(storageKey);
  fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);
}

export function readPrivateFile(storageKey: string): Buffer | null {
  const safeName = path.basename(storageKey);
  const target = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(target)) return null;
  return fs.readFileSync(target);
}

export function deletePrivateFile(storageKey: string): void {
  const safeName = path.basename(storageKey);
  const target = path.join(UPLOADS_DIR, safeName);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

export function logActivity(db: LocalDbSchema, userId: string, action: string, detail: string): void {
  db.activity.unshift({
    id: crypto.randomUUID(),
    userId,
    action,
    detail,
    createdAt: new Date().toISOString(),
  });
  const userEvents = db.activity.filter((e) => e.userId === userId);
  if (userEvents.length > 100) {
    const keepIds = new Set(userEvents.slice(0, 100).map((e) => e.id));
    db.activity = db.activity.filter((e) => e.userId !== userId || keepIds.has(e.id));
  }
}

export function pushNotification(
  db: LocalDbSchema,
  userId: string,
  kind: StoredNotification["kind"],
  title: string,
  message: string,
  href: string
): void {
  const user = db.users.find((u) => u.id === userId);
  const prefs = user?.notificationPrefs ?? DEFAULT_NOTIFICATION_PREFS;
  if (kind === "renewal" && !prefs.renewalReminders) return;
  if (kind === "assessment" && !prefs.assessmentSaved) return;
  if (kind === "decoder" && !prefs.policyDecoded) return;
  if (kind === "nominee" && !prefs.nomineeReview) return;

  db.notifications.unshift({
    id: crypto.randomUUID(),
    userId,
    kind,
    title,
    message,
    href,
    read: false,
    createdAt: new Date().toISOString(),
  });
  const userNotifs = db.notifications.filter((n) => n.userId === userId);
  if (userNotifs.length > 50) {
    const keepIds = new Set(userNotifs.slice(0, 50).map((n) => n.id));
    db.notifications = db.notifications.filter((n) => n.userId !== userId || keepIds.has(n.id));
  }
}
