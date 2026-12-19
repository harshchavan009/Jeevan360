import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSignedFileToken, getSessionUser } from "@/lib/auth";
import { decodePolicyPdf, isPdfMagicBytes } from "@/lib/pdf-tools";
import { logActivity, readDb, savePrivateFile, writeDb } from "@/lib/server-store";

const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const records = db.decodedPolicies
    .filter((d) => d.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((d) => ({
      ...d,
      downloadUrl: `/api/files/download?token=${encodeURIComponent(
        createSignedFileToken({ kind: "decoded", fileId: d.id, userId: user.id })
      )}`,
    }));

  return NextResponse.json({ decodedPolicies: records });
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

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach a PDF file." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The uploaded file is empty." }, { status: 400 });
  }

  if (file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 5 MB upload limit. Please compress or upload a smaller PDF." },
      { status: 413 }
    );
  }

  const fileNameLower = file.name.toLowerCase();
  if (!fileNameLower.endsWith(".pdf")) {
    return NextResponse.json(
      { error: "Only PDF documents (.pdf) are supported by Policy Decoder." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Verify magic bytes server-side, never trust extension or MIME alone
  if (!isPdfMagicBytes(buffer)) {
    return NextResponse.json(
      { error: "Invalid PDF signature (%PDF- header missing). Upload a genuine PDF file." },
      { status: 400 }
    );
  }

  let result;
  try {
    result = await decodePolicyPdf(buffer);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not read this PDF. It may be corrupted or password-protected.",
      },
      { status: 422 }
    );
  }

  const id = crypto.randomUUID();
  const storageKey = `decoded-${id}.pdf`;
  savePrivateFile(storageKey, buffer);

  const safeDisplayName = file.name.replace(/[^a-zA-Z0-9._\- ]+/g, "_").slice(0, 100);
  const record = {
    id,
    userId: user.id,
    fileName: safeDisplayName,
    fileSizeBytes: buffer.length,
    storageKey,
    result,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };

  const db = readDb();
  db.decodedPolicies.push(record);
  logActivity(
    db,
    user.id,
    "Policy PDF decoded",
    `Extracted ${result.fields.filter((f) => f.found).length}/${result.fields.length} fields from "${safeDisplayName}".`
  );
  writeDb(db);

  const downloadUrl = `/api/files/download?token=${encodeURIComponent(
    createSignedFileToken({ kind: "decoded", fileId: record.id, userId: user.id })
  )}`;

  return NextResponse.json({ decodedPolicy: { ...record, downloadUrl } }, { status: 201 });
}
