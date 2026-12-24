import { NextResponse } from "next/server";
import { generateSamplePolicyPdf } from "@/lib/pdf-tools";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const download = searchParams.get("download") === "1";
  const buffer = await generateSamplePolicyPdf();

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": download
        ? 'attachment; filename="JEEVAN360_Fictional_Sample_Life_Policy.pdf"'
        : 'inline; filename="JEEVAN360_Fictional_Sample_Life_Policy.pdf"',
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
