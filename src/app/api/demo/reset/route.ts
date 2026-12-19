import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { resetDemoPersonaDataForUser } from "@/lib/demo-persona";

export async function POST() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  resetDemoPersonaDataForUser(user.id);
  return NextResponse.json({ ok: true });
}
