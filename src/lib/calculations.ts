export interface ProtectionInputs {
  age: number;
  annualIncome: number;
  monthlyHouseholdExpense: number;
  dependents: number;
  existingTermCover: number;
  employerCover: number;
  homeLoan: number;
  otherLiabilities: number;
  childrenEducationGoal: number;
  otherGoals: number;
  liquidSavings: number;
  longTermInvestments: number;
  // Editable assumptions
  inflationRatePct: number;
  discountRatePct: number;
  yearsOfSupport: number;
}

export interface ProtectionBreakdown {
  liabilitiesTotal: number;
  futureExpensesPV: number;
  goalsTotal: number;
  grossRequirement: number;
  resourcesTotal: number;
  netRequirement: number;
  existingCoverTotal: number;
  protectionGap: number;
  coverageRatioPct: number;
  realRatePct: number;
  monthlySupportToday: number;
  assumptionsUsed: {
    inflationRatePct: number;
    discountRatePct: number;
    yearsOfSupport: number;
  };
  warnings: string[];
}

function clampNonNegative(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

/**
 * Educational Protection Gap Calculation Engine.
 * Formula:
 *   Net Requirement = Liabilities + Present Value of Future Expenses + Goals - Savings & Resources
 *   Protection Gap = max(0, Net Requirement - Existing Cover)
 *
 * This is an educational estimate only, not a Human Life Value (HLV) or underwriting calculation.
 */
export function calculateProtectionGap(raw: ProtectionInputs): ProtectionBreakdown {
  const warnings: string[] = [];

  const annualIncome = clampNonNegative(raw.annualIncome);
  const monthlyHouseholdExpense = clampNonNegative(raw.monthlyHouseholdExpense);
  const dependents = Math.floor(clampNonNegative(raw.dependents));
  const existingTermCover = clampNonNegative(raw.existingTermCover);
  const employerCover = clampNonNegative(raw.employerCover);
  const homeLoan = clampNonNegative(raw.homeLoan);
  const otherLiabilities = clampNonNegative(raw.otherLiabilities);
  const childrenEducationGoal = clampNonNegative(raw.childrenEducationGoal);
  const otherGoals = clampNonNegative(raw.otherGoals);
  const liquidSavings = clampNonNegative(raw.liquidSavings);
  const longTermInvestments = clampNonNegative(raw.longTermInvestments);

  const inflationRatePct = Math.min(20, Math.max(0, Number.isFinite(raw.inflationRatePct) ? raw.inflationRatePct : 6));
  const discountRatePct = Math.min(20, Math.max(0, Number.isFinite(raw.discountRatePct) ? raw.discountRatePct : 8));
  const yearsOfSupport = Math.min(40, Math.max(0, Math.round(Number.isFinite(raw.yearsOfSupport) ? raw.yearsOfSupport : 15)));

  if (annualIncome === 0) {
    warnings.push("Annual income is set to zero. Verify whether this is intentional (for example, a non-earning caregiver or student).");
  }
  if (dependents === 0) {
    warnings.push("With zero financial dependents, household income replacement may be lower unless you carry shared liabilities.");
  }
  if (raw.annualIncome < 0 || raw.monthlyHouseholdExpense < 0 || raw.homeLoan < 0 || raw.existingTermCover < 0) {
    warnings.push("Negative input values were clamped to zero for calculation safety.");
  }
  if (employerCover > 0) {
    warnings.push("Employer group cover is included here, but note it typically ends if you leave or change your job.");
  }

  const liabilitiesTotal = homeLoan + otherLiabilities;
  const annualExpense = monthlyHouseholdExpense * 12;

  // Present value of growing annuity:
  // real rate r = (1 + discount) / (1 + inflation) - 1
  const inf = inflationRatePct / 100;
  const disc = discountRatePct / 100;
  const realRate = (1 + disc) / (1 + inf) - 1;

  let futureExpensesPV = 0;
  if (dependents > 0 && annualExpense > 0 && yearsOfSupport > 0) {
    if (Math.abs(realRate) < 1e-6) {
      futureExpensesPV = annualExpense * yearsOfSupport;
    } else {
      // Growing annuity PV assuming end-of-year cashflows adjusted to today's rupees
      futureExpensesPV = annualExpense * ((1 - Math.pow(1 + realRate, -yearsOfSupport)) / realRate);
    }
  } else if (dependents === 0 && yearsOfSupport > 0 && annualExpense > 0) {
    // No dependents: do not project family income replacement expenses
    futureExpensesPV = 0;
  }

  const goalsTotal = childrenEducationGoal + otherGoals;
  const grossRequirement = liabilitiesTotal + futureExpensesPV + goalsTotal;
  const resourcesTotal = liquidSavings + longTermInvestments;
  const netRequirement = Math.max(0, grossRequirement - resourcesTotal);
  const existingCoverTotal = existingTermCover + employerCover;
  const protectionGap = Math.max(0, netRequirement - existingCoverTotal);

  const coverageRatioPct =
    netRequirement <= 0
      ? 100
      : Math.min(200, Math.round((existingCoverTotal / netRequirement) * 100));

  return {
    liabilitiesTotal: Math.round(liabilitiesTotal),
    futureExpensesPV: Math.round(futureExpensesPV),
    goalsTotal: Math.round(goalsTotal),
    grossRequirement: Math.round(grossRequirement),
    resourcesTotal: Math.round(resourcesTotal),
    netRequirement: Math.round(netRequirement),
    existingCoverTotal: Math.round(existingCoverTotal),
    protectionGap: Math.round(protectionGap),
    coverageRatioPct,
    realRatePct: Number((realRate * 100).toFixed(2)),
    monthlySupportToday: Math.round(monthlyHouseholdExpense),
    assumptionsUsed: {
      inflationRatePct,
      discountRatePct,
      yearsOfSupport,
    },
    warnings,
  };
}

export interface SimulatorScenarioInput {
  label: string;
  startingCorpus: number; // savings + term cover available to family
  liabilitiesToClear: number;
  monthlyExpense: number;
  inflationRatePct: number;
  expectedReturnPct: number;
  horizonYears: number;
  otherAnnualSupport: number; // e.g. spouse income or pension
}

export interface SimulatorYearPoint {
  year: number;
  corpusRemaining: number;
  annualNeed: number;
  cumulativeShortfall: number;
}

export interface SimulatorResult {
  label: string;
  netStartingCorpus: number;
  runwayYears: number; // fractional year when corpus runs out (or horizonYears if sustained)
  sustainedFullHorizon: boolean;
  endingCorpus: number;
  totalShortfall: number;
  firstShortfallYear: number | null;
  series: SimulatorYearPoint[];
}

/**
 * Hypothetical family financial runway projection.
 * No policy payout, return guarantee, or advisory recommendation is implied.
 */
export function simulateRunway(input: SimulatorScenarioInput): SimulatorResult {
  const horizonYears = Math.min(40, Math.max(1, Math.round(clampNonNegative(input.horizonYears))));
  const startingCorpus = clampNonNegative(input.startingCorpus);
  const liabilitiesToClear = clampNonNegative(input.liabilitiesToClear);
  const monthlyExpense = clampNonNegative(input.monthlyExpense);
  const inflation = Math.min(0.2, Math.max(0, clampNonNegative(input.inflationRatePct) / 100));
  const returnRate = Math.min(0.2, Math.max(0, clampNonNegative(input.expectedReturnPct) / 100));
  const otherAnnualSupport = clampNonNegative(input.otherAnnualSupport);

  let corpus = Math.max(0, startingCorpus - liabilitiesToClear);
  const netStartingCorpus = corpus;
  const initialDeficit = Math.max(0, liabilitiesToClear - startingCorpus);
  let cumulativeShortfall = initialDeficit;
  let firstShortfallYear: number | null = initialDeficit > 0 ? 0 : null;
  let runwayYears = initialDeficit > 0 ? 0 : horizonYears;
  let exhausted = initialDeficit > 0;

  const series: SimulatorYearPoint[] = [
    {
      year: 0,
      corpusRemaining: Math.round(corpus),
      annualNeed: Math.round(monthlyExpense * 12),
      cumulativeShortfall: Math.round(cumulativeShortfall),
    },
  ];

  for (let year = 1; year <= horizonYears; year++) {
    const inflationFactor = Math.pow(1 + inflation, year - 1);
    const annualExpense = monthlyExpense * 12 * inflationFactor;
    const annualSupport = otherAnnualSupport * inflationFactor;
    const netNeed = Math.max(0, annualExpense - annualSupport);

    const grownCorpus = corpus * (1 + returnRate);
    if (grownCorpus >= netNeed) {
      corpus = grownCorpus - netNeed;
    } else {
      const yearShortfall = netNeed - grownCorpus;
      if (!exhausted) {
        const fraction = netNeed > 0 ? grownCorpus / netNeed : 0;
        runwayYears = Number((year - 1 + fraction).toFixed(1));
        firstShortfallYear = year;
        exhausted = true;
      }
      corpus = 0;
      cumulativeShortfall += yearShortfall;
    }

    series.push({
      year,
      corpusRemaining: Math.round(corpus),
      annualNeed: Math.round(netNeed),
      cumulativeShortfall: Math.round(cumulativeShortfall),
    });
  }

  return {
    label: input.label,
    netStartingCorpus: Math.round(netStartingCorpus),
    runwayYears,
    sustainedFullHorizon: !exhausted,
    endingCorpus: Math.round(corpus),
    totalShortfall: Math.round(cumulativeShortfall),
    firstShortfallYear,
    series,
  };
}

export const DEFAULT_PROTECTION_INPUTS: ProtectionInputs = {
  age: 32,
  annualIncome: 1200000,
  monthlyHouseholdExpense: 55000,
  dependents: 3,
  existingTermCover: 2500000,
  employerCover: 1000000,
  homeLoan: 3200000,
  otherLiabilities: 300000,
  childrenEducationGoal: 2000000,
  otherGoals: 1000000,
  liquidSavings: 450000,
  longTermInvestments: 650000,
  inflationRatePct: 6,
  discountRatePct: 8,
  yearsOfSupport: 18,
};

export const DEMO_PERSONA_INPUTS: ProtectionInputs = {
  age: 34,
  annualIncome: 1450000,
  monthlyHouseholdExpense: 62000,
  dependents: 3,
  existingTermCover: 2500000,
  employerCover: 1500000,
  homeLoan: 3800000,
  otherLiabilities: 400000,
  childrenEducationGoal: 2500000,
  otherGoals: 1000000,
  liquidSavings: 500000,
  longTermInvestments: 850000,
  inflationRatePct: 6,
  discountRatePct: 7.5,
  yearsOfSupport: 20,
};

export const EMPTY_PROTECTION_INPUTS: ProtectionInputs = {
  age: 30,
  annualIncome: 0,
  monthlyHouseholdExpense: 0,
  dependents: 0,
  existingTermCover: 0,
  employerCover: 0,
  homeLoan: 0,
  otherLiabilities: 0,
  childrenEducationGoal: 0,
  otherGoals: 0,
  liquidSavings: 0,
  longTermInvestments: 0,
  inflationRatePct: 6,
  discountRatePct: 8,
  yearsOfSupport: 15,
};

export function formatRunwayYearsMonths(runwayYears: number, sustainedFullHorizon: boolean, horizonYears: number): string {
  if (sustainedFullHorizon) return `${horizonYears}+ years`;
  if (runwayYears <= 0) return "0 months";
  const wholeYears = Math.floor(runwayYears);
  const months = Math.round((runwayYears - wholeYears) * 12);
  const y = months === 12 ? wholeYears + 1 : wholeYears;
  const m = months === 12 ? 0 : months;
  const yLabel = y === 1 ? "year" : "years";
  const mLabel = m === 1 ? "month" : "months";
  if (y === 0) return `${m} ${mLabel}`;
  if (m === 0) return `${y} ${yLabel}`;
  return `${y} ${yLabel} ${m} ${mLabel}`;
}

export type ScenarioPresetId =
  | "primary_earner_unavailable"
  | "loss_of_monthly_income"
  | "unexpected_responsibility"
  | "increased_education_cost"
  | "loan_obligations";

export interface ScenarioPreset {
  id: ScenarioPresetId;
  label: string;
  description: string;
  apply: (base: {
    monthlyExpense: number;
    liabilities: number;
    inflationPct: number;
    otherAnnualSupport: number;
  }) => {
    monthlyExpense: number;
    liabilities: number;
    inflationPct: number;
    otherAnnualSupport: number;
  };
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: "primary_earner_unavailable",
    label: "Primary earner unavailable",
    description: "Standard baseline using your saved expenses, loans, and inflation.",
    apply: (b) => ({ ...b }),
  },
  {
    id: "loss_of_monthly_income",
    label: "Loss of monthly income",
    description: "Sets secondary annual income/pension support to zero.",
    apply: (b) => ({ ...b, otherAnnualSupport: 0 }),
  },
  {
    id: "unexpected_responsibility",
    label: "Unexpected responsibility",
    description: "Adds ₹10,00,000 emergency/medical obligation to liabilities.",
    apply: (b) => ({ ...b, liabilities: b.liabilities + 1_000_000 }),
  },
  {
    id: "increased_education_cost",
    label: "Increased education costs",
    description: "Raises annual inflation assumption by +2% p.a. to stress-test costs.",
    apply: (b) => ({ ...b, inflationPct: Math.min(15, b.inflationPct + 2) }),
  },
  {
    id: "loan_obligations",
    label: "Outstanding loan obligations",
    description: "Adds 20% buffer on liabilities for interest or co-signed obligations.",
    apply: (b) => ({ ...b, liabilities: Math.round(b.liabilities * 1.2) }),
  },
];

// Additional educational calculators sharing the same math hygiene
export function calculateFutureCost(presentCost: number, inflationPct: number, years: number): number {
  const c = clampNonNegative(presentCost);
  const r = Math.min(20, Math.max(0, inflationPct)) / 100;
  const n = Math.min(50, Math.max(0, years));
  return Math.round(c * Math.pow(1 + r, n));
}

export function calculateRetirementCorpus(params: {
  monthlyExpenseToday: number;
  yearsToRetirement: number;
  retirementYears: number;
  inflationPct: number;
  postRetirementReturnPct: number;
}): { monthlyExpenseAtRetirement: number; corpusRequired: number } {
  const annualToday = clampNonNegative(params.monthlyExpenseToday) * 12;
  const inf = Math.min(20, Math.max(0, params.inflationPct)) / 100;
  const ret = Math.min(20, Math.max(0, params.postRetirementReturnPct)) / 100;
  const annualAtRet = annualToday * Math.pow(1 + inf, Math.max(0, params.yearsToRetirement));
  const realRate = (1 + ret) / (1 + inf) - 1;
  const n = Math.max(1, Math.round(params.retirementYears));
  let corpus = 0;
  if (Math.abs(realRate) < 1e-6) {
    corpus = annualAtRet * n;
  } else {
    corpus = annualAtRet * ((1 - Math.pow(1 + realRate, -n)) / realRate);
  }
  return {
    monthlyExpenseAtRetirement: Math.round(annualAtRet / 12),
    corpusRequired: Math.round(corpus),
  };
}

/**
 * Purely illustrative educational range estimator for term life premiums (INR/year).
 * NOT an insurer quote, NOT underwriting, and NOT product-specific.
 */
export function estimateIllustrativeTermRange(params: {
  age: number;
  sumAssured: number;
  termYears: number;
  smoker: boolean;
}): { lowAnnual: number; highAnnual: number } {
  const age = Math.min(60, Math.max(18, params.age));
  const coverLakhs = clampNonNegative(params.sumAssured) / 100_000;
  const baseRatePerLakh = 65 + Math.max(0, age - 25) * 9 + Math.max(0, params.termYears - 20) * 3;
  const smokerMultiplier = params.smoker ? 1.55 : 1;
  const mid = coverLakhs * baseRatePerLakh * smokerMultiplier;
  return {
    lowAnnual: Math.round(mid * 0.82),
    highAnnual: Math.round(mid * 1.25),
  };
}
