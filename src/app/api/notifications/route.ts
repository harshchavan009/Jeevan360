import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/server-store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  const items = db.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({
    notifications: items,
    unreadCount: items.filter((n) => !n.read).length,
  });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: { id?: string; markAllRead?: boolean };
  try {
    body = (await request.json()) as { id?: string; markAllRead?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const db = readDb();
  if (body.markAllRead) {
    db.notifications.forEach((n) => {
      if (n.userId === user.id) n.read = true;
    });
  } else if (body.id) {
    const target = db.notifications.find((n) => n.id === body.id && n.userId === user.id);
    if (target) target.read = true;
  }
  writeDb(db);

  const items = db.notifications.filter((n) => n.userId === user.id);
  return NextResponse.json({
    notifications: items,
    unreadCount: items.filter((n) => !n.read).length,
  });
}
