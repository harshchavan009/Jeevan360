import { NextResponse } from "next/server";
import { getSessionUser, toPublicUser } from "@/lib/auth";
import { readDb } from "@/lib/server-store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  const full = db.users.find((u) => u.id === user.id);
  if (!full) return NextResponse.json({ error: "User not found." }, { status: 404 });

  const payload = {
    exportedAt: new Date().toISOString(),
    profile: toPublicUser(full),
    assessments: db.assessments.filter((a) => a.userId === user.id),
    simulations: db.simulations.filter((s) => s.userId === user.id),
    familyMembers: db.familyMembers.filter((m) => m.userId === user.id),
    vaultMetadata: db.vaultDocuments
      .filter((d) => d.userId === user.id)
      .map(({ storageKey: _ignored, ...rest }) => {
        void _ignored;
        return rest;
      }),
    bookmarks: db.bookmarks[user.id] ?? [],
    activity: db.activity.filter((e) => e.userId === user.id),
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="JEEVAN360_data_export.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
