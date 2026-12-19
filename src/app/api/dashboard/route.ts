import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ARTICLES } from "@/lib/articles";
import { readDb } from "@/lib/server-store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDb();
  const assessments = db.assessments
    .filter((a) => a.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const vaultDocuments = db.vaultDocuments
    .filter((d) => d.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const decodedPolicies = db.decodedPolicies
    .filter((p) => p.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const simulations = db.simulations.filter((s) => s.userId === user.id);
  const familyMembers = db.familyMembers.filter((m) => m.userId === user.id);
  const nomineeCount = familyMembers.filter((m) => m.isNominee).length;
  const chatCount = db.chatMessages.filter((m) => m.userId === user.id).length;

  const activity = db.activity
    .filter((e) => e.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);

  const upcomingRenewals = vaultDocuments
    .filter((d) => Boolean(d.renewalDate))
    .sort((a, b) => (a.renewalDate ?? "").localeCompare(b.renewalDate ?? ""))
    .slice(0, 5);

  const hasDemoRecords =
    assessments.some((a) => a.isDemo) ||
    vaultDocuments.some((d) => d.isDemo) ||
    decodedPolicies.some((p) => p.isDemo);

  const latest = assessments[0] ?? null;
  const recommendedArticles = latest && latest.breakdown.protectionGap > 0
    ? ARTICLES.filter((a) =>
        ["how-to-estimate-life-insurance-gap", "term-vs-endowment-plain-english", "nominee-section-39-checklist"].includes(a.slug)
      )
    : ARTICLES.slice(0, 3);

  return NextResponse.json({
    user,
    summary: {
      latestAssessment: latest,
      assessmentCount: assessments.length,
      vaultCount: vaultDocuments.length,
      decodedCount: decodedPolicies.length,
      simulationCount: simulations.length,
      familyCount: familyMembers.length,
      nomineeCount,
      chatCount,
      hasDemoRecords,
    },
    trend: [...assessments].reverse().map((a) => ({
      date: a.createdAt.slice(0, 10),
      label: a.label,
      netRequirement: a.breakdown.netRequirement,
      existingCover: a.breakdown.existingCoverTotal,
      protectionGap: a.breakdown.protectionGap,
    })),
    upcomingRenewals,
    activity,
    recommendedArticles: recommendedArticles.map((a) => ({
      slug: a.slug,
      title: a.title,
      category: a.category,
      readingTimeMinutes: a.readingTimeMinutes,
    })),
  });
}
