import zlib from "node:zlib";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { ProtectionBreakdown, ProtectionInputs } from "./calculations";
import { formatINR } from "./format";

export interface ExtractedField {
  key: string;
  label: string;
  value: string;
  found: boolean;
  pageNumber: number | null;
  excerpt: string | null;
}

export interface DecodedPolicyResult {
  pageCount: number;
  textLength: number;
  fields: ExtractedField[];
  warnings: string[];
  rawPreview: string;
}

export function isPdfMagicBytes(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
}

function escapePdfText(text: string): string {
  // pdf-lib StandardFonts (WinAnsi) cannot encode the rupee glyph (₹); replace cleanly with "INR " or "Rs. "
  return text
    .replace(/₹/g, "Rs. ")
    .replace(/[—–]/g, "-")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

function extractPdfStreamsFallback(buffer: Buffer): string[] {
  const raw = buffer.toString("latin1");
  if (!raw.includes("%%EOF")) return [];

  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  const pages: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(raw)) !== null) {
    const chunk = Buffer.from(match[1] ?? "", "latin1");
    let decoded = "";
    try {
      decoded = zlib.inflateSync(chunk).toString("latin1");
    } catch {
      decoded = chunk.toString("latin1");
    }
    if (!decoded.includes("BT") && !decoded.includes("Tj") && !decoded.includes("TJ")) continue;

    const textParts: string[] = [];
    // Match both literal strings (...) Tj and hex strings <...> Tj in order
    const tokenRegex = /(?:\(([^()]*)\)|<([0-9A-Fa-f\s]+)>)\s*Tj/g;
    let tm: RegExpExecArray | null;
    while ((tm = tokenRegex.exec(decoded)) !== null) {
      if (tm[1] !== undefined) {
        textParts.push(tm[1].replace(/\\([()\\])/g, "$1"));
      } else if (tm[2] !== undefined) {
        const hex = tm[2].replace(/\s+/g, "");
        if (hex.length >= 2 && hex.length % 2 === 0) {
          textParts.push(Buffer.from(hex, "hex").toString("latin1"));
        }
      }
    }
    const pageText = textParts.join(" ").replace(/\s+/g, " ").trim();
    if (pageText.length > 0) pages.push(pageText);
  }
  return pages;
}

/**
 * Extract per-page text using pdf-parse when available, falling back to safe zlib/literal stream scan.
 */
export async function extractPdfPages(buffer: Buffer): Promise<{ pages: string[]; warnings: string[] }> {
  const warnings: string[] = [];
  if (!isPdfMagicBytes(buffer)) {
    throw new Error("Invalid file signature. Only genuine PDF files (%PDF-) are accepted.");
  }

  try {
    // Use pdf-parse via dynamic import to keep client bundles clean
    const pdfParseMod = await import("pdf-parse/lib/pdf-parse.js");
    const pdfParse = (pdfParseMod.default ?? pdfParseMod) as (
      dataBuffer: Buffer,
      options?: {
        pagerender?: (pageData: {
          getTextContent: () => Promise<{ items: { str: string }[] }>;
        }) => Promise<string>;
      }
    ) => Promise<{ numpages: number; text: string }>;

    const collectedPages: string[] = [];
    const parsed = await pdfParse(buffer, {
      pagerender: async (pageData) => {
        const textContent = await pageData.getTextContent();
        const pageText = textContent.items.map((item) => item.str).join(" ");
        collectedPages.push(pageText);
        return pageText;
      },
    });

    if (collectedPages.length === 0 && parsed.text) {
      collectedPages.push(parsed.text);
    }

    const totalText = collectedPages.join("").trim();
    if (totalText.length < 20) {
      warnings.push(
        "Very little selectable text was detected. This PDF may be a scanned image; OCR is not enabled in this prototype."
      );
    }
    return { pages: collectedPages.length > 0 ? collectedPages : [""], warnings };
  } catch (err) {
    // Fallback for valid PDFs (e.g. pdf-lib Flate streams) when legacy pdf-parse throws in bundled runtimes
    const fallbackPages = extractPdfStreamsFallback(buffer);
    if (fallbackPages.length > 0) {
      return { pages: fallbackPages, warnings };
    }
    throw new Error(
      `Could not parse PDF structure (file may be corrupted or encrypted): ${
        err instanceof Error ? err.message : "unknown error"
      }`
    );
  }
}

interface FieldMatcher {
  key: string;
  label: string;
  patterns: RegExp[];
}

const POLICY_FIELD_MATCHERS: FieldMatcher[] = [
  {
    key: "policyNumber",
    label: "Policy Number",
    patterns: [/policy\s*(?:no\.?|number)\s*[:\-]?\s*([A-Z0-9\-\/]{5,24})/i],
  },
  {
    key: "planName",
    label: "Plan / Product Name",
    patterns: [/(?:plan|product)\s*name\s*[:\-]?\s*([A-Za-z0-9 ()&.,\-]{3,60})/i],
  },
  {
    key: "sumAssured",
    label: "Sum Assured",
    patterns: [/sum\s*assured\s*[:\-]?\s*((?:INR|Rs\.?|₹)?\s*[\d,]{4,20}(?:\.\d{1,2})?)/i],
  },
  {
    key: "policyTerm",
    label: "Policy Term",
    patterns: [/policy\s*term\s*[:\-]?\s*(\d{1,2}\s*years?)/i],
  },
  {
    key: "premiumPaymentTerm",
    label: "Premium Payment Term",
    patterns: [/premium\s*pay(?:ment|ing)?\s*term\s*[:\-]?\s*(\d{1,2}\s*years?|regular\s*pay|single\s*pay)/i],
  },
  {
    key: "modalPremium",
    label: "Instalment / Annual Premium",
    patterns: [/(?:annual|instalment|installment|modal)?\s*premium\s*(?:amount)?\s*[:\-]?\s*((?:INR|Rs\.?|₹)?\s*[\d,]{3,16}(?:\.\d{1,2})?)/i],
  },
  {
    key: "nominee",
    label: "Nominee",
    patterns: [/nominee\s*(?:name)?\s*[:\-]?\s*([A-Za-z .()]{3,50})/i],
  },
  {
    key: "freeLook",
    label: "Free-Look Period",
    patterns: [/free[\s\-]*look\s*(?:period)?\s*[:\-]?\s*(\d{1,2}\s*days?[^.\n]{0,40})/i],
  },
  {
    key: "waitingPeriod",
    label: "Waiting Period",
    patterns: [/waiting\s*period\s*[:\-]?\s*([^.\n]{3,60})/i],
  },
  {
    key: "exclusions",
    label: "Exclusions Mention",
    patterns: [/(exclusions?|suicide\s*clause)\s*[:\-]?\s*([^.\n]{6,80})/i],
  },
];

export async function decodePolicyPdf(buffer: Buffer): Promise<DecodedPolicyResult> {
  const { pages, warnings } = await extractPdfPages(buffer);

  const fields: ExtractedField[] = POLICY_FIELD_MATCHERS.map((matcher) => {
    for (let idx = 0; idx < pages.length; idx++) {
      const pageText = pages[idx] ?? "";
      for (const regex of matcher.patterns) {
        const match = pageText.match(regex);
        if (match) {
          const captured = (match[2] ?? match[1] ?? match[0]).replace(/\s+/g, " ").trim();
          const start = Math.max(0, (match.index ?? 0) - 24);
          const end = Math.min(pageText.length, (match.index ?? 0) + match[0].length + 40);
          const excerpt = pageText.slice(start, end).replace(/\s+/g, " ").trim();
          return {
            key: matcher.key,
            label: matcher.label,
            value: captured.slice(0, 90),
            found: true,
            pageNumber: idx + 1,
            excerpt,
          };
        }
      }
    }

    return {
      key: matcher.key,
      label: matcher.label,
      value: "Not found in document",
      found: false,
      pageNumber: null,
      excerpt: null,
    };
  });

  const combined = pages.join("\n\n").trim();
  return {
    pageCount: pages.length,
    textLength: combined.length,
    fields,
    warnings,
    rawPreview: combined.slice(0, 1200),
  };
}

/**
 * Generates a real downloadable PDF report from a stored Protection Assessment.
 */
export async function generateAssessmentReportPdf(params: {
  userName: string;
  label: string;
  createdAt: string;
  inputs: ProtectionInputs;
  breakdown: ProtectionBreakdown;
  notes?: string;
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(0.059, 0.161, 0.259);
  const teal = rgb(0.051, 0.478, 0.431);
  const slate = rgb(0.28, 0.34, 0.42);
  const lightBg = rgb(0.945, 0.961, 0.976);
  const border = rgb(0.847, 0.878, 0.91);

  let y = 795;

  // Header bar
  page.drawRectangle({ x: 0, y: 745, width: 595.28, height: 97, color: navy });
  page.drawText("JEEVAN360", { x: 42, y: 800, size: 20, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText("Educational Protection Gap Assessment Report", {
    x: 42,
    y: 778,
    size: 11,
    font: fontRegular,
    color: rgb(0.84, 0.9, 0.96),
  });
  page.drawText(
    escapePdfText(`Prepared for: ${params.userName} | Generated: ${params.createdAt.slice(0, 10)}`),
    { x: 42, y: 758, size: 9, font: fontRegular, color: rgb(0.75, 0.82, 0.9) }
  );

  y = 712;
  page.drawText(escapePdfText(`Assessment: ${params.label}`), {
    x: 42,
    y,
    size: 14,
    font: fontBold,
    color: navy,
  });
  y -= 28;

  // Summary box
  page.drawRectangle({
    x: 42,
    y: y - 72,
    width: 511,
    height: 76,
    color: lightBg,
    borderColor: border,
    borderWidth: 1,
  });

  const summaryItems = [
    { label: "Estimated Net Requirement", val: formatINR(params.breakdown.netRequirement) },
    { label: "Existing Cover Included", val: formatINR(params.breakdown.existingCoverTotal) },
    { label: "Estimated Protection Gap", val: formatINR(params.breakdown.protectionGap) },
    { label: "Coverage Ratio", val: `${params.breakdown.coverageRatioPct}%` },
  ];

  summaryItems.forEach((item, i) => {
    const colX = 56 + i * 124;
    page.drawText(item.label, { x: colX, y: y - 22, size: 8, font: fontRegular, color: slate });
    page.drawText(escapePdfText(item.val), {
      x: colX,
      y: y - 46,
      size: 13,
      font: fontBold,
      color: i === 2 ? teal : navy,
    });
  });

  y -= 104;

  const drawTableSection = (title: string, rows: [string, string][]) => {
    page.drawText(title, { x: 42, y, size: 11, font: fontBold, color: navy });
    y -= 10;
    page.drawLine({ start: { x: 42, y }, end: { x: 553, y }, thickness: 1, color: border });
    y -= 16;

    for (const [k, v] of rows) {
      page.drawText(escapePdfText(k), { x: 42, y, size: 9.5, font: fontRegular, color: slate });
      page.drawText(escapePdfText(v), {
        x: 390,
        y,
        size: 9.5,
        font: fontBold,
        color: navy,
      });
      y -= 18;
    }
    y -= 10;
  };

  drawTableSection("1. Formula Component Breakdown", [
    ["Home Loan + Other Liabilities", formatINR(params.breakdown.liabilitiesTotal)],
    [
      `Future Household Expenses (PV, ${params.inputs.yearsOfSupport} yrs)`,
      formatINR(params.breakdown.futureExpensesPV),
    ],
    ["Goals (Education + Other Milestones)", formatINR(params.breakdown.goalsTotal)],
    ["Gross Requirement", formatINR(params.breakdown.grossRequirement)],
    ["Less: Liquid Savings & Investments", `- ${formatINR(params.breakdown.resourcesTotal)}`],
    ["Net Protection Requirement", formatINR(params.breakdown.netRequirement)],
    ["Less: Existing Personal Term Cover", `- ${formatINR(params.inputs.existingTermCover)}`],
    ["Less: Employer Group Cover", `- ${formatINR(params.inputs.employerCover)}`],
    ["Estimated Protection Gap (min 0)", formatINR(params.breakdown.protectionGap)],
  ]);

  drawTableSection("2. Key Inputs & Editable Assumptions", [
    ["Age / Dependents", `${params.inputs.age} years / ${params.inputs.dependents} dependents`],
    ["Annual Income", formatINR(params.inputs.annualIncome)],
    ["Monthly Household Expense (today)", formatINR(params.inputs.monthlyHouseholdExpense)],
    ["Inflation Assumption", `${params.inputs.inflationRatePct}% p.a.`],
    ["Discount / Return Assumption", `${params.inputs.discountRatePct}% p.a.`],
    ["Implied Real Discount Rate", `${params.breakdown.realRatePct}% p.a.`],
    ["Years of Family Support", `${params.inputs.yearsOfSupport} years`],
  ]);

  if (params.notes) {
    drawTableSection("3. User Notes", [[params.notes.slice(0, 90), ""]]);
  }

  // Disclaimer footer box
  page.drawRectangle({
    x: 42,
    y: 52,
    width: 511,
    height: 76,
    color: rgb(0.996, 0.965, 0.914),
    borderColor: rgb(0.89, 0.72, 0.42),
    borderWidth: 1,
  });
  page.drawText("Important Educational Disclaimer", {
    x: 54,
    y: 110,
    size: 9.5,
    font: fontBold,
    color: rgb(0.55, 0.25, 0.04),
  });
  const disclaimerLines = [
    "This report is an educational estimate generated by JEEVAN360, an independent prototype built for",
    "SBI Life IdeationX 3.0. It is not an official SBI Life document, not a Human Life Value (HLV) or",
    "underwriting calculation, and not regulated financial advice. Please consult an IRDAI-licensed",
    "advisor and review the official policy contract before making any insurance purchase decision.",
  ];
  disclaimerLines.forEach((line, i) => {
    page.drawText(line, {
      x: 54,
      y: 94 - i * 12,
      size: 8,
      font: fontRegular,
      color: rgb(0.45, 0.22, 0.05),
    });
  });

  return doc.save({ useObjectStreams: false });
}

/**
 * Generates an illustrative multi-page sample policy PDF for the demo persona and Policy Decoder testing.
 */
export async function generateSamplePolicyPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  // Page 1: Schedule
  const p1 = doc.addPage([595.28, 841.89]);
  p1.drawText("ILLUSTRATIVE SAMPLE POLICY SCHEDULE (DEMO ONLY)", {
    x: 48,
    y: 790,
    size: 13,
    font: fontBold,
    color: rgb(0.06, 0.16, 0.26),
  });
  p1.drawText("Not an official insurer document. Created solely to demonstrate JEEVAN360 Policy Decoder.", {
    x: 48,
    y: 770,
    size: 9,
    font: fontRegular,
    color: rgb(0.4, 0.45, 0.52),
  });

  const p1Lines = [
    "Policy Number: DEMO-TERM-2026-4821",
    "Plan Name: Illustrative Pure Term Protection Plan",
    "Life Assured: Aarav Kulkarni (Demo Persona)",
    "Sum Assured: Rs. 25,00,000",
    "Policy Term: 30 years",
    "Premium Payment Term: 20 years",
    "Annual Premium: Rs. 14,850",
    "Nominee Name: Meera Kulkarni (Spouse)",
    "Payment Mode: Yearly",
    "Date of Commencement: 15-01-2024",
  ];
  p1Lines.forEach((line, i) => {
    p1.drawText(line, { x: 48, y: 720 - i * 24, size: 11, font: fontRegular });
  });

  // Page 2: Key Terms & Exclusions
  const p2 = doc.addPage([595.28, 841.89]);
  p2.drawText("KEY TERMS, FREE-LOOK & EXCLUSIONS (ILLUSTRATIVE SAMPLE)", {
    x: 48,
    y: 790,
    size: 12,
    font: fontBold,
    color: rgb(0.06, 0.16, 0.26),
  });
  const p2Lines = [
    "Free-Look Period: 30 days from receipt of electronic or physical policy document.",
    "Waiting Period: 90 days applies to optional critical illness rider if opted.",
    "Exclusions: Suicide clause limits payout during the first 12 months from commencement.",
    "Notice: This sample omits policy wording sections to demonstrate honest Not found handling.",
    "Always verify terms against the original signed policy contract.",
  ];
  p2Lines.forEach((line, i) => {
    p2.drawText(line, { x: 48, y: 730 - i * 28, size: 10.5, font: fontRegular });
  });

  const bytes = await doc.save({ useObjectStreams: false });
  return Buffer.from(bytes);
}
