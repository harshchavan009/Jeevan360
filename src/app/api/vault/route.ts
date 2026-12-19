import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSignedFileToken, getSessionUser } from "@/lib/auth";
import { isPdfMagicBytes } from "@/lib/pdf-tools";
import { logActivity, readDb, savePrivateFile, writeDb } from "@/lib/server-store";
import { createVaultMetaSchema } from "@/lib/validation";

const MAX_VAULT_BYTES = 5 * 1024 * 1024; // 5 MB

function isAllowedMagicBytes(buffer: Buffer, ext: string): boolean {
  if (ext === ".pdf") return isPdfMagicBytes(buffer);
  if (ext === ".png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
  return false;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const docs = db.vaultDocuments
    .filter((d) => d.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((d) => ({
      ...d,
      downloadUrl: `/api/files/download?token=${encodeURIComponent(
        createSignedFileToken({ kind: "vault", fileId: d.id, userId: user.id })
      )}`,
    }));

  return NextResponse.json({ documents: docs });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form upload." }, { status: 400 });
  }

  const metaParsed = createVaultMetaSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    insurerOrIssuer: formData.get("insurerOrIssuer") ?? "",
    policyNumberLast4: formData.get("policyNumberLast4") ?? "",
    renewalDate: formData.get("renewalDate") ? String(formData.get("renewalDate")) : undefined,
    notes: formData.get("notes") ?? "",
  });

  if (!metaParsed.success) {
    return NextResponse.json(
      { error: metaParsed.error.issues[0]?.message ?? "Invalid document metadata." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach a PDF, PNG, or JPG file." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
  }

  if (file.size > MAX_VAULT_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 5 MB limit." },
      { status: 413 }
    );
  }

  const lower = file.name.toLowerCase();
  const ext = lower.endsWith(".pdf")
    ? ".pdf"
    : lower.endsWith(".png")
      ? ".png"
      : lower.endsWith(".jpg")
        ? ".jpg"
        : lower.endsWith(".jpeg")
          ? ".jpeg"
          : "";

  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported file type. Upload a PDF, PNG, or JPG file." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isAllowedMagicBytes(buffer, ext)) {
    return NextResponse.json(
      { error: "File contents do not match the declared file type." },
      { status: 400 }
    );
  }

  const id = crypto.randomUUID();
  const storageKey = `vault-${id}${ext}`;
  savePrivateFile(storageKey, buffer);

  const mimeType =
    ext === ".pdf" ? "application/pdf" : ext === ".png" ? "image/png" : "image/jpeg";
  const safeDisplayName = file.name.replace(/[^a-zA-Z0-9._\- ]+/g, "_").slice(0, 100);

  const record = {
    id,
    userId: user.id,
    title: metaParsed.data.title,
    category: metaParsed.data.category,
    insurerOrIssuer: metaParsed.data.insurerOrIssuer,
    policyNumberLast4: metaParsed.data.policyNumberLast4,
    renewalDate: metaParsed.data.renewalDate ?? null,
    notes: metaParsed.data.notes,
    fileName: safeDisplayName,
    fileSizeBytes: buffer.length,
    storageKey,
    mimeType,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.vaultDocuments.push(record);
  logActivity(db, user.id, "Vault document added", `Stored "${record.title}" (${record.category}).`);
  writeDb(db);

  const downloadUrl = `/api/files/download?token=${encodeURIComponent(
    createSignedFileToken({ kind: "vault", fileId: record.id, userId: user.id })
  )}`;

  return NextResponse.json({ document: { ...record, downloadUrl } }, { status: 201 });
}
