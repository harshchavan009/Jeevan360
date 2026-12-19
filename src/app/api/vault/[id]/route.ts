import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { deletePrivateFile, logActivity, readDb, writeDb } from "@/lib/server-store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const target = db.vaultDocuments.find((d) => d.id === id && d.userId === user.id);
  if (!target) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  deletePrivateFile(target.storageKey);
  db.vaultDocuments = db.vaultDocuments.filter((d) => !(d.id === id && d.userId === user.id));
  logActivity(db, user.id, "Vault document deleted", `Removed "${target.title}".`);
  writeDb(db);

  return NextResponse.json({ ok: true });
}
