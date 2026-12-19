import crypto from "node:crypto";
import {
  DEMO_PERSONA_INPUTS,
  calculateProtectionGap,
  simulateRunway,
} from "./calculations";
import { decodePolicyPdf, generateSamplePolicyPdf } from "./pdf-tools";
import {
  deletePrivateFile,
  logActivity,
  pushNotification,
  readDb,
  savePrivateFile,
  writeDb,
} from "./server-store";

export async function loadDemoPersonaDataForUser(userId: string): Promise<{
  assessmentsCreated: number;
  vaultDocsCreated: number;
  decodedCreated: number;
}> {
  const db = readDb();

  // Clear previous demo rows for this user first (idempotent)
  const oldVault = db.vaultDocuments.filter((d) => d.userId === userId && d.isDemo);
  oldVault.forEach((d) => deletePrivateFile(d.storageKey));
  db.vaultDocuments = db.vaultDocuments.filter((d) => !(d.userId === userId && d.isDemo));

  const oldDecoded = db.decodedPolicies.filter((d) => d.userId === userId && d.isDemo);
  oldDecoded.forEach((d) => deletePrivateFile(d.storageKey));
  db.decodedPolicies = db.decodedPolicies.filter((d) => !(d.userId === userId && d.isDemo));

  db.assessments = db.assessments.filter((a) => !(a.userId === userId && a.isDemo));
  db.simulations = db.simulations.filter((s) => !(s.userId === userId && s.label.includes("(Sample)")));
  db.familyMembers = db.familyMembers.filter((m) => !(m.userId === userId && m.phone === "98000-00001"));

  const now = Date.now();
  const earlierDate = new Date(now - 1000 * 60 * 60 * 24 * 60).toISOString();
  const currentDate = new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString();

  // 1. Two realistic historical assessments for comparison & trend chart
  const earlierInputs = {
    ...DEMO_PERSONA_INPUTS,
    existingTermCover: 1500000,
    homeLoan: 4200000,
    childrenEducationGoal: 2200000,
    liquidSavings: 350000,
    yearsOfSupport: 20,
  };
  db.assessments.push({
    id: crypto.randomUUID(),
    userId,
    label: "Baseline Review (Sample Persona)",
    inputs: earlierInputs,
    breakdown: calculateProtectionGap(earlierInputs),
    notes: "Illustrative sample data: initial review before updated savings.",
    isDemo: true,
    createdAt: earlierDate,
  });

  const currentId = crypto.randomUUID();
  db.assessments.push({
    id: currentId,
    userId,
    label: "Aarav Kulkarni - Current Review",
    inputs: DEMO_PERSONA_INPUTS,
    breakdown: calculateProtectionGap(DEMO_PERSONA_INPUTS),
    notes: "Illustrative sample data: salaried household, 3 dependents, active home loan.",
    isDemo: true,
    createdAt: currentDate,
  });

  // 2. Sample simulation linked to current assessment
  const simA = simulateRunway({
    label: "A",
    startingCorpus: 1350000 + 4000000,
    liabilitiesToClear: 4200000,
    monthlyExpense: 62000,
    inflationRatePct: 6,
    expectedReturnPct: 7.5,
    horizonYears: 20,
    otherAnnualSupport: 0,
  });
  const simB = simulateRunway({
    label: "B",
    startingCorpus: 1350000 + 16000000,
    liabilitiesToClear: 4200000,
    monthlyExpense: 62000,
    inflationRatePct: 6,
    expectedReturnPct: 7.5,
    horizonYears: 20,
    otherAnnualSupport: 0,
  });
  db.simulations.unshift({
    id: crypto.randomUUID(),
    userId,
    label: "Primary Earner Baseline (Sample)",
    preset: "primary_earner_unavailable",
    assessmentId: currentId,
    scenarioACover: 4000000,
    scenarioBCover: 16000000,
    savings: 1350000,
    liabilities: 4200000,
    monthlyExpense: 62000,
    inflationPct: 6,
    returnPct: 7.5,
    horizonYears: 20,
    otherAnnualSupport: 0,
    runwayAYears: simA.runwayYears,
    runwayBYears: simB.runwayYears,
    createdAt: currentDate,
  });

  // 3. Real sample policy PDF decoded
  const samplePdfBuffer = await generateSamplePolicyPdf();
  const decodedResult = await decodePolicyPdf(samplePdfBuffer);

  const decodedKey = `demo-decoded-${crypto.randomUUID()}.pdf`;
  savePrivateFile(decodedKey, samplePdfBuffer);
  db.decodedPolicies.push({
    id: crypto.randomUUID(),
    userId,
    fileName: "Illustrative_Term_Schedule_Sample.pdf",
    fileSizeBytes: samplePdfBuffer.length,
    storageKey: decodedKey,
    result: decodedResult,
    isDemo: true,
    createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
  });

  // 4. Vault documents
  const vaultKey1 = `demo-vault-${crypto.randomUUID()}.pdf`;
  savePrivateFile(vaultKey1, samplePdfBuffer);
  const in24Days = new Date(now + 1000 * 60 * 60 * 24 * 24).toISOString().slice(0, 10);
  db.vaultDocuments.push({
    id: crypto.randomUUID(),
    userId,
    title: "Pure Term Life Policy Schedule",
    category: "life_policy",
    insurerOrIssuer: "Illustrative Insurer",
    policyNumberLast4: "4821",
    renewalDate: in24Days,
    notes: "Illustrative sample policy PDF for demonstration.",
    fileName: "Illustrative_Term_Schedule_Sample.pdf",
    fileSizeBytes: samplePdfBuffer.length,
    storageKey: vaultKey1,
    mimeType: "application/pdf",
    isDemo: true,
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 12).toISOString(),
  });

  const vaultKey2 = `demo-vault-${crypto.randomUUID()}.pdf`;
  savePrivateFile(vaultKey2, samplePdfBuffer);
  const in75Days = new Date(now + 1000 * 60 * 60 * 24 * 75).toISOString().slice(0, 10);
  db.vaultDocuments.push({
    id: crypto.randomUUID(),
    userId,
    title: "Home Loan Amortisation Snapshot",
    category: "loan_schedule",
    insurerOrIssuer: "Illustrative Housing Lender",
    policyNumberLast4: "1094",
    renewalDate: in75Days,
    notes: "Annual balance check recommended.",
    fileName: "Illustrative_Loan_Schedule_Sample.pdf",
    fileSizeBytes: samplePdfBuffer.length,
    storageKey: vaultKey2,
    mimeType: "application/pdf",
    isDemo: true,
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
  });

  // 5. Family members & nominee
  db.familyMembers.push(
    {
      id: crypto.randomUUID(),
      userId,
      name: "Meera Kulkarni",
      relationship: "spouse",
      age: 32,
      isDependent: true,
      isNominee: true,
      nomineeSharePct: 100,
      phone: "98000-00001",
      createdAt: currentDate,
    },
    {
      id: crypto.randomUUID(),
      userId,
      name: "Riya Kulkarni",
      relationship: "child",
      age: 6,
      isDependent: true,
      isNominee: false,
      nomineeSharePct: 0,
      phone: "98000-00001",
      createdAt: currentDate,
    }
  );

  // 6. Real notifications + activity
  pushNotification(
    db,
    userId,
    "renewal",
    "Policy renewal in 24 days",
    "Pure Term Life Policy Schedule (****4821) is due for annual review.",
    "/app/vault"
  );
  pushNotification(
    db,
    userId,
    "assessment",
    "Sample persona loaded",
    "Created 2 assessments, 1 simulation, 1 decoded PDF, and 2 Family Vault items.",
    "/app/reports"
  );
  logActivity(
    db,
    userId,
    "Sample persona loaded",
    "Created 2 assessments, 1 simulation, 1 decoded PDF, 2 Vault items, and 2 family records."
  );

  writeDb(db);
  return { assessmentsCreated: 2, vaultDocsCreated: 2, decodedCreated: 1 };
}

export function resetDemoPersonaDataForUser(userId: string): void {
  const db = readDb();

  const oldVault = db.vaultDocuments.filter((d) => d.userId === userId && d.isDemo);
  oldVault.forEach((d) => deletePrivateFile(d.storageKey));
  db.vaultDocuments = db.vaultDocuments.filter((d) => !(d.userId === userId && d.isDemo));

  const oldDecoded = db.decodedPolicies.filter((d) => d.userId === userId && d.isDemo);
  oldDecoded.forEach((d) => deletePrivateFile(d.storageKey));
  db.decodedPolicies = db.decodedPolicies.filter((d) => !(d.userId === userId && d.isDemo));

  db.assessments = db.assessments.filter((a) => !(a.userId === userId && a.isDemo));
  db.simulations = db.simulations.filter((s) => !(s.userId === userId && s.label.includes("(Sample)")));
  db.familyMembers = db.familyMembers.filter((m) => !(m.userId === userId && m.phone === "98000-00001"));

  logActivity(db, userId, "Sample data reset", "Removed all illustrative sample records from your workspace.");
  writeDb(db);
}
