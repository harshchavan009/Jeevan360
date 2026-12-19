import { z } from "zod";

export const languageSchema = z.enum(["en", "hi", "gu"]);

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name (at least 2 characters).").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72)
    .regex(/[A-Za-z]/, "Password must include at least one letter.")
    .regex(/\d/, "Password must include at least one number."),
  preferredLanguage: languageSchema.default("en"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const protectionInputsSchema = z.object({
  age: z.coerce.number().int().min(18, "Age must be between 18 and 75.").max(75),
  annualIncome: z.coerce.number().min(0).max(500_000_000),
  monthlyHouseholdExpense: z.coerce.number().min(0).max(50_000_000),
  dependents: z.coerce.number().int().min(0).max(20),
  existingTermCover: z.coerce.number().min(0).max(1_000_000_000),
  employerCover: z.coerce.number().min(0).max(500_000_000),
  homeLoan: z.coerce.number().min(0).max(500_000_000),
  otherLiabilities: z.coerce.number().min(0).max(500_000_000),
  childrenEducationGoal: z.coerce.number().min(0).max(500_000_000),
  otherGoals: z.coerce.number().min(0).max(500_000_000),
  liquidSavings: z.coerce.number().min(0).max(500_000_000),
  longTermInvestments: z.coerce.number().min(0).max(1_000_000_000),
  inflationRatePct: z.coerce.number().min(0).max(20),
  discountRatePct: z.coerce.number().min(0).max(20),
  yearsOfSupport: z.coerce.number().int().min(0).max(40),
});

export const createAssessmentSchema = z.object({
  label: z.string().trim().min(2, "Provide a short label for this assessment.").max(80),
  inputs: protectionInputsSchema,
  notes: z.string().trim().max(500).optional(),
});

export const assistantRequestSchema = z.object({
  question: z.string().trim().min(2, "Ask a question of at least 2 characters.").max(800),
  language: languageSchema.default("en"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  topic: z.enum(["general", "feedback", "methodology", "demo_request"]),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(1500),
});

export const vaultCategorySchema = z.enum([
  "life_policy",
  "health_policy",
  "nominee_id",
  "loan_schedule",
  "other",
]);

export const createVaultMetaSchema = z.object({
  title: z.string().trim().min(2, "Enter a document title.").max(100),
  category: vaultCategorySchema,
  insurerOrIssuer: z.string().trim().max(80).optional().default(""),
  policyNumberLast4: z.string().trim().max(8).optional().default(""),
  renewalDate: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD date format."),
  notes: z.string().trim().max(400).optional().default(""),
});

export const bookmarkToggleSchema = z.object({
  articleSlug: z.string().trim().min(2).max(100),
});
