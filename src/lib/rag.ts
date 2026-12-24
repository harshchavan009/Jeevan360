import { ARTICLES } from "./articles";
import { INSURANCE_GLOSSARY } from "./glossary";
import { KNOWLEDGE_BASE, type SupportedLanguage } from "./knowledge-base";

export interface RagChunk {
  id: string;
  kind: "article" | "glossary" | "knowledge";
  title: string;
  url: string;
  text: string;
  keywords: string[];
}

let cachedIndex: RagChunk[] | null = null;

export function getRagIndex(): RagChunk[] {
  if (cachedIndex) return cachedIndex;

  const chunks: RagChunk[] = [];

  for (const kb of KNOWLEDGE_BASE) {
    chunks.push({
      id: kb.id,
      kind: "knowledge",
      title: kb.sourceTitle,
      url: kb.sourceUrl,
      text: `${kb.topic}: ${kb.answer.en} ${kb.answer.hi} ${kb.answer.gu}`,
      keywords: [...kb.keywords, ...kb.topic.toLowerCase().split(/\s+/)],
    });
  }

  for (const art of ARTICLES) {
    chunks.push({
      id: `art-${art.slug}`,
      kind: "article",
      title: art.title,
      url: `/learn/${art.slug}`,
      text: `${art.title}. ${art.summary} ${art.keyTakeaways.join(" ")} ${art.sections.map((s) => s.body).join(" ")}`,
      keywords: `${art.title} ${art.category} ${art.summary}`
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3),
    });
  }

  for (const g of INSURANCE_GLOSSARY) {
    chunks.push({
      id: `glo-${g.id}`,
      kind: "glossary",
      title: `Glossary: ${g.term}`,
      url: "/app/assistant",
      text: `${g.term} (${g.category}): ${g.definition.en} | HI: ${g.definition.hi} | GU: ${g.definition.gu}`,
      keywords: g.term
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    });
  }

  cachedIndex = chunks;
  return chunks;
}

export function retrieveTopChunks(
  question: string,
  language: SupportedLanguage,
  topK = 4
): RagChunk[] {
  const qLower = question.toLowerCase();
  const qTokens = qLower
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const scored = getRagIndex().map((chunk) => {
    let score = 0;
    const textLower = chunk.text.toLowerCase();

    for (const kw of chunk.keywords) {
      if (qLower.includes(kw)) {
        score += kw.length >= 6 ? 5 : 3;
      }
    }
    for (const tok of qTokens) {
      if (tok.length >= 3 && textLower.includes(tok)) {
        score += 1;
      }
    }

    // Slight boost to language-curated knowledge chunks for HI/GU
    if (language !== "en" && chunk.kind === "knowledge" && score > 0) {
      score += 2;
    }

    return { chunk, score };
  });

  return scored
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((item) => item.chunk);
}
