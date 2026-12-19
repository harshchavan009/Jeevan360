import { describe, expect, it } from "vitest";
import {
  DEFAULT_PROTECTION_INPUTS,
  calculateProtectionGap,
  simulateRunway,
} from "../src/lib/calculations";

describe("calculateProtectionGap", () => {
  it("computes the exact spec formula accurately", () => {
    const res = calculateProtectionGap({
      age: 35,
      annualIncome: 1200000,
      monthlyHouseholdExpense: 50000,
      dependents: 2,
      existingTermCover: 2000000,
      employerCover: 500000,
      homeLoan: 3000000,
      otherLiabilities: 200000,
      childrenEducationGoal: 1500000,
      otherGoals: 500000,
      liquidSavings: 400000,
      longTermInvestments: 600000,
      inflationRatePct: 6,
      discountRatePct: 6, // 0% real rate => exact simple sum
      yearsOfSupport: 10,
    });

    // futureExpensesPV = 50,000 * 12 * 10 = 6,000,000
    expect(res.liabilitiesTotal).toBe(3200000);
    expect(res.futureExpensesPV).toBe(6000000);
    expect(res.goalsTotal).toBe(2000000);
    expect(res.grossRequirement).toBe(11200000);
    expect(res.resourcesTotal).toBe(1000000);
    expect(res.netRequirement).toBe(10200000);
    expect(res.existingCoverTotal).toBe(2500000);
    expect(res.protectionGap).toBe(7700000);
  });

  it("handles zero income gracefully with a warning", () => {
    const res = calculateProtectionGap({
      ...DEFAULT_PROTECTION_INPUTS,
      annualIncome: 0,
    });
    expect(res.warnings.some((w) => w.toLowerCase().includes("zero"))).toBe(true);
    expect(Number.isFinite(res.protectionGap)).toBe(true);
  });

  it("sets future household expense replacement to zero when dependents = 0", () => {
    const res = calculateProtectionGap({
      ...DEFAULT_PROTECTION_INPUTS,
      dependents: 0,
    });
    expect(res.futureExpensesPV).toBe(0);
    expect(res.warnings.some((w) => w.toLowerCase().includes("zero financial dependents"))).toBe(true);
  });

  it("clamps negative inputs to zero", () => {
    const res = calculateProtectionGap({
      ...DEFAULT_PROTECTION_INPUTS,
      annualIncome: -100000,
      homeLoan: -500000,
      existingTermCover: -200000,
    });
    expect(res.liabilitiesTotal).toBe(DEFAULT_PROTECTION_INPUTS.otherLiabilities);
    expect(res.warnings.some((w) => w.toLowerCase().includes("negative"))).toBe(true);
  });

  it("returns zero protection gap when existing cover exceeds requirement", () => {
    const res = calculateProtectionGap({
      ...DEFAULT_PROTECTION_INPUTS,
      existingTermCover: 50000000,
    });
    expect(res.protectionGap).toBe(0);
    expect(res.coverageRatioPct).toBe(200); // capped cleanly
  });

  it("handles very large values without NaN or Infinity", () => {
    const res = calculateProtectionGap({
      ...DEFAULT_PROTECTION_INPUTS,
      annualIncome: 500_000_000,
      monthlyHouseholdExpense: 5_000_000,
      homeLoan: 100_000_000,
      existingTermCover: 10_000_000,
    });
    expect(Number.isFinite(res.protectionGap)).toBe(true);
    expect(res.protectionGap).toBeGreaterThan(0);
  });
});

describe("simulateRunway", () => {
  it("reports immediate deficit when liabilities exceed starting corpus", () => {
    const res = simulateRunway({
      label: "Underfunded",
      startingCorpus: 1000000,
      liabilitiesToClear: 3000000,
      monthlyExpense: 50000,
      inflationRatePct: 6,
      expectedReturnPct: 7,
      horizonYears: 20,
      otherAnnualSupport: 0,
    });
    expect(res.runwayYears).toBe(0);
    expect(res.firstShortfallYear).toBe(0);
    expect(res.sustainedFullHorizon).toBe(false);
    expect(res.totalShortfall).toBeGreaterThan(2000000);
  });

  it("sustains full horizon when expanded cover is sufficient", () => {
    const res = simulateRunway({
      label: "Well funded",
      startingCorpus: 25000000,
      liabilitiesToClear: 2000000,
      monthlyExpense: 50000,
      inflationRatePct: 6,
      expectedReturnPct: 8,
      horizonYears: 20,
      otherAnnualSupport: 120000,
    });
    expect(res.sustainedFullHorizon).toBe(true);
    expect(res.runwayYears).toBe(20);
    expect(res.totalShortfall).toBe(0);
    expect(res.endingCorpus).toBeGreaterThan(0);
  });
});
