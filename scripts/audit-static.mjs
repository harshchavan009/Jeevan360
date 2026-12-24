import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");
const REPORT_PATH = path.join(ROOT, "docs", "STATIC_DATA_REPORT.md");

const PATTERNS = [
  { label: "Hardcoded rupee literal", regex: /₹\s?[\d,]+(?:\.\d+)?/g },
  { label: "Placeholder email/name", regex: /\b(john\s+doe|jane\s+doe|lorem\s+ipsum)\b/gi },
  { label: "Internal sample persona ref", regex: /\bAarav Kulkarni\b/g },
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = walk(SRC_DIR);
const findings = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, idx) => {
    for (const p of PATTERNS) {
      const m = line.match(p.regex);
      if (m) {
        findings.push({ rel, line: idx + 1, label: p.label, match: m.join(", ") });
      }
    }
  });
}

fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
const report = [
  "# JEEVAN360 Static Data Audit Report",
  "",
  `Generated: ${new Date().toISOString()}`,
  `Files scanned: ${files.length}`,
  `Findings: ${findings.length}`,
  "",
  findings.length === 0
    ? "No static-data findings detected."
    : "| File | Line | Pattern | Match |\n| --- | --- | --- | --- |\n" +
      findings.map((f) => `| \`${f.rel}\` | ${f.line} | ${f.label} | \`${f.match}\` |`).join("\n"),
  "",
  "> Note: Demo persona constants inside `src/lib/demo-persona.ts` and `src/lib/calculations.ts` are intentionally isolated behind explicit user actions (\"Load sample persona\").",
].join("\n");

fs.writeFileSync(REPORT_PATH, report, "utf8");
console.log(`Static data audit complete: ${findings.length} finding(s) written to docs/STATIC_DATA_REPORT.md`);
