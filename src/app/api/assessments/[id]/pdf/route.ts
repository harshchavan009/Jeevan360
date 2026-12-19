import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateAssessmentReportPdf } from "@/lib/pdf-tools";
import { readDb } from "@/lib/server-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const assessment = db.assessments.find((a) => a.id === id && a.userId === user.id);
  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found." }, { status: 404 });
  }

  const pdfBytes = await generateAssessmentReportPdf({
    userName: user.fullName,
    label: assessment.label,
    createdAt: assessment.createdAt,
    inputs: assessment.inputs,
    breakdown: assessment.breakdown,
    notes: assessment.notes,
  });

  const safeSlug = assessment.label.replace(/[^a-zA-Z0-9_-]+/g, "_").slice(0, 40) || "assessment";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="JEEVAN360_${safeSlug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
