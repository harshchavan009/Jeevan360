import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";
import { bookmarkToggleSchema } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const db = readDb();
  return NextResponse.json({ bookmarks: db.bookmarks[user.id] ?? [] });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = bookmarkToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid article slug." }, { status: 400 });
  }

  const db = readDb();
  const current = new Set(db.bookmarks[user.id] ?? []);
  let bookmarked = false;
  if (current.has(parsed.data.articleSlug)) {
    current.delete(parsed.data.articleSlug);
  } else {
    current.add(parsed.data.articleSlug);
    bookmarked = true;
  }
  db.bookmarks[user.id] = Array.from(current);
  writeDb(db);

  return NextResponse.json({ bookmarked, bookmarks: db.bookmarks[user.id] });
}
