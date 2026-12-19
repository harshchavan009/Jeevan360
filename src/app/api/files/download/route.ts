import { NextResponse } from "next/server";
import { getSessionUser, verifySignedFileToken } from "@/lib/auth";
import { readDb, readPrivateFile } from "@/lib/server-store";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") ?? "";
  const verified = verifySignedFileToken(token);
  if (!verified) {
    return NextResponse.json({ error: "Invalid or expired download link." }, { status: 403 });
  }

  // Enforce owner match against active authenticated session
  if (verified.userId !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const db = readDb();
  if (verified.kind === "vault") {
    const doc = db.vaultDocuments.find((d) => d.id === verified.fileId && d.userId === user.id);
    if (!doc) return NextResponse.json({ error: "File not found." }, { status: 404 });
    const bytes = readPrivateFile(doc.storageKey);
    if (!bytes) return NextResponse.json({ error: "Stored file missing." }, { status: 404 });

    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `inline; filename="${doc.fileName.replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const decoded = db.decodedPolicies.find((d) => d.id === verified.fileId && d.userId === user.id);
  if (!decoded) return NextResponse.json({ error: "File not found." }, { status: 404 });
  const bytes = readPrivateFile(decoded.storageKey);
  if (!bytes) return NextResponse.json({ error: "Stored file missing." }, { status: 404 });

  return new NextResponse(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${decoded.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
