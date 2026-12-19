-- JEEVAN360 Seed Data for Educational Articles
insert into public.articles (slug, title, summary, category, reading_time_minutes, published_date, source_label, source_url, content)
values
  (
    'how-to-estimate-life-insurance-gap',
    'How to Estimate a Family Protection Gap Without Thumb Rules',
    'Why 10x annual income can understate cover for households with home loans and young children, and how to read a component-based calculation.',
    'Planning',
    4,
    '2026-10-12',
    'JEEVAN360 Methodology',
    '/how-it-works',
    '{"keyTakeaways":["Add liabilities, PV of future expenses, and goals.","Subtract existing liquid savings and investments.","Treat employer group cover separately from personal term cover."]}'::jsonb
  ),
  (
    'term-vs-endowment-plain-english',
    'Term Insurance vs Endowment Plans in Plain Language',
    'Separating pure protection from savings-linked policies so first-time Indian buyers understand what each rupee of premium actually buys.',
    'Basics',
    5,
    '2026-09-28',
    'IRDAI Policyholder Education Handbook',
    'https://policyholder.gov.in/',
    '{"keyTakeaways":["Term plans are pure protection with lower premiums per lakh.","Endowment plans combine cover and savings with maturity payout."]}'::jsonb
  ),
  (
    'free-look-waiting-period-exclusions',
    'Free-Look Period, Waiting Periods, and Exclusions Explained',
    'The three contract clauses every policyholder should locate within 48 hours of receiving a policy document.',
    'Policy Terms',
    4,
    '2026-10-20',
    'IRDAI Protection of Policyholders Interests (2024)',
    'https://irdai.gov.in/',
    '{"keyTakeaways":["30-day free-look period under IRDAI 2024 framework.","Check suicide clause and rider waiting periods."]}'::jsonb
  )
on conflict (slug) do nothing;
