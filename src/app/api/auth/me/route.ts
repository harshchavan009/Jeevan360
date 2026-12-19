import { NextResponse } from "next/server";
import { getSessionUser, toPublicUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";
import { languageSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: { preferredLanguage?: unknown };
  try {
    body = (await request.json()) as { preferredLanguage?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = languageSchema.safeParse(body.preferredLanguage);
  if (!parsed.success) {
    return NextResponse.json({ error: "Unsupported language." }, { status: 400 });
  }

  const db = readDb();
  const target = db.users.find((u) => u.id === user.id);
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }
  target.preferredLanguage = parsed.data;
  writeDb(db);

  return NextResponse.json({ user: toPublicUser(target) });
}
