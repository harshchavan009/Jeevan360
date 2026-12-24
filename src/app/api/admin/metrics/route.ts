import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ARTICLES, ARTICLE_CATEGORIES } from "@/lib/articles";
import { INSURANCE_GLOSSARY } from "@/lib/glossary";
import { readDb } from "@/lib/server-store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  const db = readDb();
  const assessmentsCompleted = db.assessments.length;
  const gapsIdentified = db.assessments.filter((a) => a.breakdown.protectionGap > 0).length;
  const policiesDecoded = db.decodedPolicies.length;
  const vaultDocuments = db.vaultDocuments.length;
  const nomineesRecorded = db.familyMembers.filter((m) => m.isNominee).length;
  const assistantReplies = db.chatMessages.filter((m) => m.role === "assistant").length;
  const helpfulVotes = db.chatMessages.filter((m) => m.feedback === "up").length;
  const notHelpfulVotes = db.chatMessages.filter((m) => m.feedback === "down").length;
  const openTickets = db.supportTickets.filter((t) => t.status === "open").length;
  const callbackLeads = db.callbackLeads.length;

  // Aggregate counts only; zero personal data exposed
  return NextResponse.json({
    label: "Pilot usage counts (aggregate, no personal data)",
    generatedAt: new Date().toISOString(),
    metrics: {
      assessmentsCompleted,
      gapsIdentified,
      policiesDecoded,
      vaultDocuments,
      nomineesRecorded,
      assistantReplies,
      helpfulVotes,
      notHelpfulVotes,
      openTickets,
      callbackLeads,
    },
    contentInventory: {
      articlesCount: ARTICLES.length,
      categoriesCount: ARTICLE_CATEGORIES.length,
      glossaryTermsCount: INSURANCE_GLOSSARY.length,
    },
  });
}
