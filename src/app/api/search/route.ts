import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ARTICLES } from "@/lib/articles";
import { readDb } from "@/lib/server-store";

const APP_PAGES = [
  { title: "Dashboard", href: "/app", kind: "Page" },
  { title: "Protection Planner (6-step wizard)", href: "/app/planner", kind: "Page" },
  { title: "FutureLife Simulator", href: "/app/simulator", kind: "Page" },
  { title: "Bhasha Assistant", href: "/app/assistant", kind: "Page" },
  { title: "Policy Decoder", href: "/app/decoder", kind: "Page" },
  { title: "Family Vault & Nominees", href: "/app/vault", kind: "Page" },
  { title: "Reports & PDF Export", href: "/app/reports", kind: "Page" },
  { title: "Learn Hub", href: "/app/learn", kind: "Page" },
  { title: "Extra Calculators", href: "/app/calculators", kind: "Page" },
  { title: "Claims Readiness & Help", href: "/app/claims", kind: "Page" },
  { title: "Settings & Privacy", href: "/app/settings", kind: "Page" },
];

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  const db = readDb();
  const pages = APP_PAGES.filter((p) => !q || p.title.toLowerCase().includes(q));
  const articles = ARTICLES.filter(
    (a) => !q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)
  )
    .slice(0, 6)
    .map((a) => ({ title: a.title, href: `/learn/${a.slug}`, kind: `Article · ${a.category}` }));

  const reports = db.assessments
    .filter((a) => a.userId === user.id && (!q || a.label.toLowerCase().includes(q)))
    .slice(0, 5)
    .map((a) => ({ title: a.label, href: "/app/reports", kind: "Saved Report" }));

  const vault = db.vaultDocuments
    .filter(
      (d) =>
        d.userId === user.id &&
        (!q || d.title.toLowerCase().includes(q) || d.insurerOrIssuer.toLowerCase().includes(q))
    )
    .slice(0, 5)
    .map((d) => ({ title: d.title, href: "/app/vault", kind: "Vault Document" }));

  return NextResponse.json({
    results: [...pages.slice(0, 6), ...reports, ...vault, ...articles],
  });
}
