import { describe, expect, it } from "vitest";
import { answerWithLocalRag } from "../src/lib/knowledge-base";
import {
  decodePolicyPdf,
  generateAssessmentReportPdf,
  generateSamplePolicyPdf,
  isPdfMagicBytes,
} from "../src/lib/pdf-tools";
import { checkRateLimit, resetRateLimitsForTests } from "../src/lib/rate-limit";
import { DEMO_PERSONA_INPUTS, calculateProtectionGap } from "../src/lib/calculations";

describe("PDF validation, extraction, and generation", () => {
  it("rejects non-PDF magic bytes", () => {
    expect(isPdfMagicBytes(Buffer.from("HELLO WORLD"))).toBe(false);
    expect(isPdfMagicBytes(Buffer.from("%PDF-1.7\n..."))).toBe(true);
  });

  it("generates a real sample PDF and decodes fields with page references", async () => {
    const pdfBuffer = await generateSamplePolicyPdf();
    expect(isPdfMagicBytes(pdfBuffer)).toBe(true);
    expect(pdfBuffer.length).toBeGreaterThan(500);

    const decoded = await decodePolicyPdf(pdfBuffer);
    expect(decoded.pageCount).toBe(2);
    const sumAssured = decoded.fields.find((f) => f.key === "sumAssured");
    expect(sumAssured?.found).toBe(true);
    expect(sumAssured?.pageNumber).toBe(1);

    const freeLook = decoded.fields.find((f) => f.key === "freeLook");
    expect(freeLook?.found).toBe(true);
    expect(freeLook?.pageNumber).toBe(2);
  });

  it("generates a downloadable PDF report from stored assessment data", async () => {
    const breakdown = calculateProtectionGap(DEMO_PERSONA_INPUTS);
    const bytes = await generateAssessmentReportPdf({
      userName: "Test User",
      label: "Unit Test Report",
      createdAt: "2026-12-19T10:00:00.000Z",
      inputs: DEMO_PERSONA_INPUTS,
      breakdown,
    });
    expect(isPdfMagicBytes(Buffer.from(bytes))).toBe(true);
    expect(bytes.length).toBeGreaterThan(1000);
  });
});

describe("Bhasha Assistant guardrails & multilingual RAG", () => {
  it("refuses to invent SBI Life policy premiums", () => {
    const res = answerWithLocalRag("What is the exact premium for SBI Life eShield Next?", "en");
    expect(res.refused).toBe(true);
    expect(res.reply.toLowerCase()).toContain("cannot verify");
  });

  it("answers in Hindi and Gujarati with source citations", () => {
    const hi = answerWithLocalRag("टर्म और एंडोमेंट में अंतर बताएं", "hi");
    expect(hi.refused).toBe(false);
    expect(hi.sources.length).toBeGreaterThan(0);

    const gu = answerWithLocalRag("ફ્રી-લુક સમયગાળો શું છે?", "gu");
    expect(gu.refused).toBe(false);
    expect(gu.sources.length).toBeGreaterThan(0);
  });
});

describe("Rate limiter", () => {
  it("blocks requests over the configured threshold", () => {
    resetRateLimitsForTests();
    expect(checkRateLimit("test:ip", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("test:ip", 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("test:ip", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.resetAfterSeconds).toBeGreaterThan(0);
  });
});
