import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDb } from "@/lib/server-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await context.params;
  const db = readDb();
  const policy = (db.policies ?? []).find((p) => p.id === id && p.userId === user.id);
  if (!policy || !policy.nextDueDate) {
    return NextResponse.json({ error: "Policy or due date not found." }, { status: 404 });
  }

  const dt = policy.nextDueDate.replace(/-/g, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JEEVAN360//Premium Reminder//EN",
    "BEGIN:VEVENT",
    `UID:${policy.id}@jeevan360.local`,
    `DTSTART;VALUE=DATE:${dt}`,
    `SUMMARY:Life Insurance Premium Due - ${policy.insurerName}`,
    `DESCRIPTION:Reminder for ${policy.policyType} policy (****${policy.policyNumberLast4 || "XXXX"}). Amount: INR ${policy.annualPremium}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="JEEVAN360_reminder_${dt}.ics"`,
    },
  });
}
