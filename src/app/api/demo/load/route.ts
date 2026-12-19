import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { loadDemoPersonaDataForUser } from "@/lib/demo-persona";

export async function POST() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const result = await loadDemoPersonaDataForUser(user.id);
  return NextResponse.json({
    ok: true,
    label: "Illustrative sample data loaded into database",
    ...result,
  });
}
