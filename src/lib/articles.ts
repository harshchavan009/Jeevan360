export type ArticleCategory =
  | "Basics"
  | "Policy Terms"
  | "Claims & Nominee"
  | "Planning"
  | "Premiums & Riders"
  | "Regulation & Rights"
  | "Family Readiness";

export interface Article {
  slug: string;
  title: string;
  summary: string;
  category: ArticleCategory;
  readingTimeMinutes: number;
  publishedDate: string;
  sourceLabel: string;
  sourceUrl: string;
  keyTakeaways: string[];
  sections: { heading: string; body: string }[];
  relatedSlugs: string[];
}

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  "Basics",
  "Policy Terms",
  "Claims & Nominee",
  "Planning",
  "Premiums & Riders",
  "Regulation & Rights",
  "Family Readiness",
];

export const ARTICLES: Article[] = [
  {
    slug: "how-to-estimate-life-insurance-gap",
    title: "How to Estimate a Family Protection Gap Without Thumb Rules",
    summary: "Why 10x annual income can understate cover for households with loans and young children, and how to read a component-based estimate.",
    category: "Planning",
    readingTimeMinutes: 4,
    publishedDate: "2026-10-12",
    sourceLabel: "IRDAI Policyholder Education Handbook",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Add liabilities, present value of future expenses, and major milestones.",
      "Subtract existing liquid savings and investments earmarked for the family.",
      "Compare net requirement against personal cover separately from employer cover.",
    ],
    sections: [
      { heading: "Why simple income multiples fall short", body: "Rules like 10x annual income ignore home loans, children's education timelines, and existing investments. Two families with identical salaries can need very different cover." },
      { heading: "The four building blocks", body: "Add outstanding liabilities, the present value of future living expenses over your chosen support years, and planned goals. Subtract liquid savings and investments, then subtract existing cover to see the gap." },
    ],
    relatedSlugs: ["term-vs-endowment-plain-english", "employer-group-cover-limits"],
  },
  {
    slug: "term-vs-endowment-plain-english",
    title: "Term Insurance vs Endowment Plans in Plain Language",
    summary: "Separating pure protection from savings-linked policies so first-time buyers understand what each rupee buys.",
    category: "Basics",
    readingTimeMinutes: 5,
    publishedDate: "2026-09-28",
    sourceLabel: "IRDAI Policyholder Education Handbook",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Term plans are pure protection with lower premiums per lakh of sum assured.",
      "Endowment plans combine cover and savings with a maturity benefit.",
      "Always review the Customer Information Sheet before deciding.",
    ],
    sections: [
      { heading: "Pure protection vs bundled savings", body: "A term policy pays out on a valid death claim during the policy term, with no maturity benefit if you survive. Endowment policies add a savings element and charge higher premiums for the same sum assured." },
    ],
    relatedSlugs: ["how-to-estimate-life-insurance-gap", "ulip-lock-in-and-charges"],
  },
  {
    slug: "policy-term-vs-premium-payment-term",
    title: "Policy Term vs Premium Payment Term: What Changes?",
    summary: "Comparing Regular Pay and Limited Pay structures and how to evaluate total cash outflow over time.",
    category: "Policy Terms",
    readingTimeMinutes: 3,
    publishedDate: "2026-10-04",
    sourceLabel: "IRDAI Policyholder Glossary",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Policy term is how long coverage remains active.",
      "Premium payment term (PPT) is how many years you pay premiums.",
      "Limited Pay shortens payment years but raises each instalment.",
    ],
    sections: [
      { heading: "Keeping the two clocks separate", body: "In Regular Pay, PPT equals the policy term. In Limited Pay, you finish payments earlier while cover continues for the full policy term." },
    ],
    relatedSlugs: ["regular-limited-single-pay", "reading-your-policy-schedule"],
  },
  {
    slug: "free-look-waiting-period-exclusions",
    title: "Free-Look Period, Waiting Periods, and Exclusions Explained",
    summary: "The three contract clauses every policyholder should locate within 48 hours of receiving a policy document.",
    category: "Regulation & Rights",
    readingTimeMinutes: 4,
    publishedDate: "2026-10-20",
    sourceLabel: "IRDAI Protection of Policyholders' Interests (2024)",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "IRDAI's 2024 framework provides a 30-day free-look period from receipt.",
      "Individual life policies carry a standard 12-month suicide clause.",
      "Optional riders often carry separate waiting and survival periods.",
    ],
    sections: [
      { heading: "Inspecting the policy immediately", body: "Check your name, age, sum assured, policy term, PPT, nominee spelling, and medical disclosures. Raise written cancellation requests inside the 30-day free-look window if terms differ from expectations." },
    ],
    relatedSlugs: ["nominee-section-39-checklist", "customer-information-sheet-guide"],
  },
  {
    slug: "nominee-section-39-checklist",
    title: "Nominee Details & Section 39 Checklist",
    summary: "Practical steps to keep nominee records current so your family faces less friction during a claim.",
    category: "Claims & Nominee",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-02",
    sourceLabel: "Insurance Act, 1938 (Section 39)",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "Ensure nominee name matches government ID exactly.",
      "Update nomination after marriage, childbirth, or family changes.",
      "Name an appointee when the nominee is a minor.",
    ],
    sections: [
      { heading: "Beneficial nominees", body: "When spouse, parents, or children are named as nominees under Section 39 of the Insurance Act, they are generally treated as beneficial nominees unless specified otherwise." },
    ],
    relatedSlugs: ["claims-documents-checklist", "appointee-for-minor-nominees"],
  },
  {
    slug: "reading-your-policy-schedule",
    title: "How to Read Your Policy Schedule in Five Minutes",
    summary: "A guided walkthrough of the most important numbers on page 1 and 2 of an Indian life insurance contract.",
    category: "Basics",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-10",
    sourceLabel: "IRDAI CIS Guidelines",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "Verify sum assured, policy term, PPT, and modal premium first.",
      "Confirm risk commencement date and next renewal due date.",
      "The signed policy contract always overrides any summary tool.",
    ],
    sections: [
      { heading: "Core schedule lines", body: "Compare every line on your issued policy schedule directly against your submitted proposal form and report errors immediately." },
    ],
    relatedSlugs: ["customer-information-sheet-guide", "free-look-waiting-period-exclusions"],
  },
  {
    slug: "employer-group-cover-limits",
    title: "Why Employer Group Life Cover Is Rarely Enough",
    summary: "Understanding job-change risk, flat coverage caps, and how to separate personal term cover from workplace benefits.",
    category: "Planning",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-12",
    sourceLabel: "IRDAI Policyholder Education Portal",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Workplace cover usually ends the day employment ends.",
      "Switching jobs or pausing a career can leave dependents unprotected.",
      "Individual term cover stays independent of your employer.",
    ],
    sections: [
      { heading: "Portability matters", body: "Treat employer cover as a helpful bonus rather than your core foundation, especially when carrying long-term home loans or raising children." },
    ],
    relatedSlugs: ["how-to-estimate-life-insurance-gap", "reviewing-cover-after-life-events"],
  },
  {
    slug: "ulip-lock-in-and-charges",
    title: "ULIP Basics: Five-Year Lock-In and Market Risk",
    summary: "How Unit Linked Insurance Plans allocate premiums across protection and market-linked funds.",
    category: "Basics",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-14",
    sourceLabel: "IRDAI Product Regulations",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "ULIPs carry a statutory 5-year lock-in period.",
      "Investment risk is borne by the policyholder.",
      "Always inspect mortality, allocation, and fund management charges.",
    ],
    sections: [
      { heading: "Reviewing charges before committing", body: "Read the benefit illustration showing net yield after charges under standard assumed return rates before purchasing any market-linked plan." },
    ],
    relatedSlugs: ["term-vs-endowment-plain-english"],
  },
  {
    slug: "regular-limited-single-pay",
    title: "Regular Pay, Limited Pay, and Single Pay Compared",
    summary: "Choosing a premium payment pattern that fits your cashflow stability and long-term liquidity.",
    category: "Premiums & Riders",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-15",
    sourceLabel: "IRDAI Policyholder Glossary",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Regular Pay spreads cost evenly across the full term.",
      "Limited Pay suits earners wanting to finish payments earlier.",
      "Single Pay demands high upfront liquidity.",
    ],
    sections: [
      { heading: "Opportunity cost check", body: "Compare the higher annual instalment of Limited Pay against investing the difference elsewhere while paying Regular Pay." },
    ],
    relatedSlugs: ["policy-term-vs-premium-payment-term", "grace-period-and-lapse"],
  },
  {
    slug: "optional-riders-guide",
    title: "Optional Riders: Critical Illness, Accidental Death, and Waiver of Premium",
    summary: "What common add-ons cover, what they exclude, and when to inspect waiting and survival periods.",
    category: "Premiums & Riders",
    readingTimeMinutes: 5,
    publishedDate: "2026-11-16",
    sourceLabel: "IRDAI Policyholder Education Handbook",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Riders expand base coverage for an additional premium.",
      "Critical illness riders list exact covered illnesses and survival periods.",
      "Waiver of premium keeps the base policy active after qualifying events.",
    ],
    sections: [
      { heading: "Read the rider brochure separately", body: "Each rider has its own definitions, exclusions, and benefit caps. Confirm whether a critical illness payout reduces the base sum assured or pays in addition." },
    ],
    relatedSlugs: ["free-look-waiting-period-exclusions"],
  },
  {
    slug: "grace-period-and-lapse",
    title: "Grace Periods, Policy Lapse, and Revival Rules",
    summary: "What happens if you miss a premium due date and how to restore lapsed coverage safely.",
    category: "Premiums & Riders",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-17",
    sourceLabel: "IRDAI Policyholder Guidelines",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Grace period is typically 15 days for monthly mode and 30 days for yearly mode.",
      "Missing the grace deadline can lapse active protection.",
      "Revival may require overdue premiums, interest, and fresh health declarations.",
    ],
    sections: [
      { heading: "Avoiding accidental lapse", body: "Enable renewal reminders in your Family Vault and consider setting auto-pay on a stable bank account." },
    ],
    relatedSlugs: ["reading-your-policy-schedule"],
  },
  {
    slug: "customer-information-sheet-guide",
    title: "Understanding the Customer Information Sheet (CIS)",
    summary: "How to use the standardised summary sheet issued alongside Indian life policies.",
    category: "Regulation & Rights",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-18",
    sourceLabel: "IRDAI CIS Circular",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "Summarises policy type, sum assured, terms, exclusions, and claim procedure.",
      "Highlights free-look cancellation and grievance contact channels.",
      "Keep the CIS alongside the schedule inside your Family Vault.",
    ],
    sections: [
      { heading: "Why CIS helps first-time buyers", body: "It translates long legal clauses into a concise checklist so you can verify essentials before signing off." },
    ],
    relatedSlugs: ["reading-your-policy-schedule", "bima-bharosa-grievance-guide"],
  },
  {
    slug: "section-45-disclosure-rule",
    title: "Honest Proposal Disclosures & Section 45 Explained",
    summary: "Why accurate medical, occupation, and habit disclosures protect your family's future claim.",
    category: "Regulation & Rights",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-19",
    sourceLabel: "Insurance Act, 1938 (Section 45)",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "Always fill or carefully verify your own proposal form.",
      "Disclose smoking, pre-existing conditions, and existing policies honestly.",
      "Under Section 45, a policy cannot be questioned on any ground after 3 years.",
    ],
    sections: [
      { heading: "Why shortcuts hurt claims", body: "Non-disclosure during proposal submission is one of the most common reasons for early claim disputes. Transparency protects your nominee." },
    ],
    relatedSlugs: ["claims-documents-checklist"],
  },
  {
    slug: "bima-bharosa-grievance-guide",
    title: "How Policyholder Grievances Work in India",
    summary: "Escalation path from the insurer's Grievance Redressal Officer to Bima Bharosa and the Insurance Ombudsman.",
    category: "Regulation & Rights",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-20",
    sourceLabel: "IRDAI Bima Bharosa Portal",
    sourceUrl: "https://bimabharosa.irdai.gov.in/",
    keyTakeaways: [
      "Start with the insurer's official Grievance Redressal Officer in writing.",
      "Escalate unresolved complaints to IRDAI's Bima Bharosa portal.",
      "The Insurance Ombudsman provides independent dispute resolution.",
    ],
    sections: [
      { heading: "Keep written records", body: "Always retain policy numbers, complaint reference IDs, emails, and receipt copies when escalating any service or claim issue." },
    ],
    relatedSlugs: ["customer-information-sheet-guide"],
  },
  {
    slug: "claims-documents-checklist",
    title: "Life Insurance Claim Documents Checklist for Families",
    summary: "The core documents nominees typically need to submit for a smooth claim intimation and settlement.",
    category: "Claims & Nominee",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-21",
    sourceLabel: "IRDAI Policyholder Portal",
    sourceUrl: "https://policyholder.gov.in/",
    keyTakeaways: [
      "Original or e-policy document, death certificate, and claim form.",
      "Nominee photo ID, address proof, and cancelled cheque / bank details.",
      "Additional records may apply for accidental or hospitalised events.",
    ],
    sections: [
      { heading: "Prepare before an emergency", body: "Use the JEEVAN360 Claims Readiness checklist to map which documents are already stored in your Family Vault and share locations with your nominee." },
    ],
    relatedSlugs: ["nominee-section-39-checklist", "family-emergency-binder"],
  },
  {
    slug: "appointee-for-minor-nominees",
    title: "Naming an Appointee When Your Nominee Is a Minor",
    summary: "Ensuring smooth payout handling if a child under 18 is named on your life insurance policy.",
    category: "Claims & Nominee",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-22",
    sourceLabel: "Insurance Act, 1938 (Section 39)",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "A minor cannot directly give a valid discharge for claim proceeds.",
      "Name a trusted adult appointee until the child turns 18.",
      "Inform the appointee where your policy records are kept.",
    ],
    sections: [
      { heading: "Updating once the child turns 18", body: "Review your policy nomination after your child reaches adulthood to confirm details stay current." },
    ],
    relatedSlugs: ["nominee-section-39-checklist"],
  },
  {
    slug: "inflation-and-education-planning",
    title: "How Inflation Affects Long-Term Family Expenses & Education Goals",
    summary: "Why a goal priced at ₹20 lakh today can require far more in 12 to 15 years under steady inflation.",
    category: "Planning",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-23",
    sourceLabel: "JEEVAN360 Calculation Engine",
    sourceUrl: "/app/calculators",
    keyTakeaways: [
      "Compounding inflation steadily erodes purchasing power.",
      "Education costs often grow faster than general household expenses.",
      "Use the Future Cost calculator to test conservative inflation rates.",
    ],
    sections: [
      { heading: "Testing multiple inflation rates", body: "Instead of picking a single optimistic rate, test both 6% and 8% inflation in the planner and simulator to see how resilient your cover stays." },
    ],
    relatedSlugs: ["how-to-estimate-life-insurance-gap"],
  },
  {
    slug: "reviewing-cover-after-life-events",
    title: "Five Life Events That Trigger a Protection Review",
    summary: "When to revisit your protection gap, nominees, and policy records as responsibilities grow.",
    category: "Planning",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-24",
    sourceLabel: "JEEVAN360 Planning Guide",
    sourceUrl: "/app/planner",
    keyTakeaways: [
      "Marriage, childbirth, a new home loan, job switch, or caring for parents.",
      "Re-run the planner once a year and compare against your previous report.",
      "Update nominee records promptly after any family change.",
    ],
    sections: [
      { heading: "Annual 15-minute checkup", body: "Compare your current saved assessment against last year's baseline inside Reports to track how loans and savings shift your gap." },
    ],
    relatedSlugs: ["employer-group-cover-limits", "nominee-section-39-checklist"],
  },
  {
    slug: "family-emergency-binder",
    title: "Building a Digital Family Emergency Index",
    summary: "Organising insurer names, masked policy numbers, loan contacts, and nominee details in one accessible place.",
    category: "Family Readiness",
    readingTimeMinutes: 4,
    publishedDate: "2026-11-25",
    sourceLabel: "JEEVAN360 Vault Guide",
    sourceUrl: "/app/vault",
    keyTakeaways: [
      "Record every active life, health, and loan policy in one index.",
      "Note the insurer claim helpline and branch details.",
      "Tell your spouse or nominee how to locate documents during stress.",
    ],
    sections: [
      { heading: "Why families lose track of policies", body: "Scattered emails and paper folders make claims harder during grief. A structured Family Vault with renewal dates prevents both missed premiums and lost policies." },
    ],
    relatedSlugs: ["claims-documents-checklist", "teaching-family-policy-basics"],
  },
  {
    slug: "teaching-family-policy-basics",
    title: "Talking to Parents and Spouse About Life Insurance in Their Language",
    summary: "Making household protection decisions transparent across English, Hindi, and Gujarati speakers.",
    category: "Family Readiness",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-26",
    sourceLabel: "JEEVAN360 Multilingual Guide",
    sourceUrl: "/app/assistant",
    keyTakeaways: [
      "Shared clarity prevents surprises for nominees later.",
      "Use Bhasha Assistant in Hindi or Gujarati to explain core terms.",
      "Review renewal dates together once a year.",
    ],
    sections: [
      { heading: "Shared literacy builds trust", body: "When nominees understand what a policy covers and what exclusions exist, the family makes steadier financial decisions together." },
    ],
    relatedSlugs: ["family-emergency-binder"],
  },
  {
    slug: "policy-assignment-home-loans",
    title: "Home Loans and Policy Assignment: What Borrowers Should Know",
    summary: "How assigning a life policy to a lender works and why separate personal cover still matters.",
    category: "Policy Terms",
    readingTimeMinutes: 3,
    publishedDate: "2026-11-27",
    sourceLabel: "Insurance Act, 1938 (Section 38 Overview)",
    sourceUrl: "https://irdai.gov.in/",
    keyTakeaways: [
      "Assignment gives the lender first right to claim proceeds up to loan dues.",
      "Review whether your cover only clears the loan or also supports living costs.",
      "Obtain a formal reassignment letter once the loan is fully repaid.",
    ],
    sections: [
      { heading: "Keep loan cover distinct from income cover", body: "Clearing a home loan protects the roof, yet your family still needs funds for monthly bills and education." },
    ],
    relatedSlugs: ["how-to-estimate-life-insurance-gap"],
  },
];
