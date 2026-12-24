import { describe, expect, it } from "vitest";
import { ARTICLES, ARTICLE_CATEGORIES } from "../src/lib/articles";
import {
  SCENARIO_PRESETS,
  calculateFutureCost,
  calculateRetirementCorpus,
  estimateIllustrativeTermRange,
  formatRunwayYearsMonths,
  simulateRunway,
} from "../src/lib/calculations";
import { INSURANCE_GLOSSARY } from "../src/lib/glossary";

describe("Phase 2 content & glossary coverage", () => {
  it("has at least 20 articles across 7 categories", () => {
    expect(ARTICLE_CATEGORIES.length).toBe(7);
    expect(ARTICLES.length).toBeGreaterThanOrEqual(20);
  });

  it("has at least 40 glossary terms translated in EN, HI, and GU", () => {
    expect(INSURANCE_GLOSSARY.length).toBeGreaterThanOrEqual(40);
    for (const term of INSURANCE_GLOSSARY) {
      expect(term.definition.en.length).toBeGreaterThan(5);
      expect(term.definition.hi.length).toBeGreaterThan(5);
      expect(term.definition.gu.length).toBeGreaterThan(5);
    }
  });
});

describe("Phase 2 simulator presets & reconciliation", () => {
  it("provides 5 transparent scenario presets", () => {
    expect(SCENARIO_PRESETS.length).toBe(5);
  });

  it("reconciles runway year with first zero corpus year in series", () => {
    const sim = simulateRunway({
      label: "Reconcile",
      startingCorpus: 5_000_000,
      liabilitiesToClear: 2_000_000,
      monthlyExpense: 60_000,
      inflationRatePct: 6,
      expectedReturnPct: 7,
      horizonYears: 20,
      otherAnnualSupport: 0,
    });
    expect(sim.firstShortfallYear).not.toBeNull();
    const zeroPoint = sim.series.find((p) => p.corpusRemaining === 0 && p.year > 0);
    expect(zeroPoint?.year).toBe(sim.firstShortfallYear);
    expect(Math.ceil(sim.runwayYears)).toBe(sim.firstShortfallYear);
  });

  it("formats runway in years and months cleanly", () => {
    expect(formatRunwayYearsMonths(20, true, 20)).toBe("20+ years");
    expect(formatRunwayYearsMonths(0, false, 20)).toBe("0 months");
    expect(formatRunwayYearsMonths(4.5, false, 20)).toBe("4 years 6 months");
    expect(formatRunwayYearsMonths(1.083, false, 20)).toBe("1 year 1 month");
    expect(formatRunwayYearsMonths(2, false, 20)).toBe("2 years");
  });
});

describe("Additional educational calculators", () => {
  it("computes future education cost accurately", () => {
    expect(calculateFutureCost(1_000_000, 10, 2)).toBe(1_210_000);
  });

  it("computes retirement corpus cleanly", () => {
    const res = calculateRetirementCorpus({
      monthlyExpenseToday: 50_000,
      yearsToRetirement: 20,
      retirementYears: 25,
      inflationPct: 6,
      postRetirementReturnPct: 8,
    });
    expect(res.monthlyExpenseAtRetirement).toBeGreaterThan(150_000);
    expect(res.corpusRequired).toBeGreaterThan(20_000_000);
  });

  it("estimates illustrative term range higher for smokers", () => {
    const nonSmoker = estimateIllustrativeTermRange({ age: 32, sumAssured: 10_000_000, termYears: 25, smoker: false });
    const smoker = estimateIllustrativeTermRange({ age: 32, sumAssured: 10_000_000, termYears: 25, smoker: true });
    expect(nonSmoker.highAnnual).toBeGreaterThan(nonSmoker.lowAnnual);
    expect(smoker.lowAnnual).toBeGreaterThan(nonSmoker.lowAnnual);
  });
});
