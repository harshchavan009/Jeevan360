"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSearch,
  FolderLock,
  GraduationCap,
  HeartHandshake,
  Home,
  Languages,
  LineChart,
  ShieldCheck,
  Sunset,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { useLanguage } from "@/components/LanguageProvider";
import { ARTICLES } from "@/lib/articles";
import { DEMO_PERSONA_INPUTS, calculateProtectionGap } from "@/lib/calculations";
import { formatINR } from "@/lib/format";

const HERO_SLIDES = [
  {
    src: "/images/hero-family.jpg",
    alt: "Smiling multi-generational Indian family enjoying time outdoors in a riverside garden",
    eyebrow: "Plan With Clarity, Protect What Matters",
    headline: "Celebrate family moments with real protection clarity.",
    subline:
      "Replace guesswork and 10x income rules with a transparent, editable gap estimate built for first-time Indian buyers.",
    ctaLabel: "Start protection planner",
    ctaHref: "/login?next=/app/planner",
  },
  {
    src: "/images/hero-lifestyle.jpg",
    alt: "Cheerful mature Indian couple relaxing beside a calm green river in soft morning light",
    eyebrow: "Confidence Across Every Life Stage",
    headline: "See how long your savings and cover support your home.",
    subline:
      "Model household runway across inflation scenarios, decode policy PDFs, and learn in English, Hindi, or Gujarati.",
    ctaLabel: "Explore FutureLife Simulator",
    ctaHref: "/simulator",
  },
];

const FAQS = [
  {
    question: "How is this different from a regular life insurance premium calculator?",
    answer:
      "A premium calculator asks how much you can pay per month and quotes a plan. JEEVAN360 starts from your household reality: active loans, monthly expenses, children's education goals, savings, and existing cover. Every assumption (inflation, discount rate, support years) is visible and editable so you understand why a cover figure makes sense before talking to any advisor.",
  },
  {
    question: "Does JEEVAN360 sell insurance or belong to SBI Life?",
    answer:
      "No. JEEVAN360 is an independent educational prototype created for the SBI Life IdeationX 3.0 competition. It is not affiliated with or endorsed by SBI Life Insurance, does not issue quotes, and does not sell policies or provide regulated financial advice.",
  },
  {
    question: "Should I rely only on the life cover provided by my employer?",
    answer:
      "Employer group term cover is helpful while you work there, yet it usually ends the day you resign, retire, or change jobs. Inside the Protection Planner, you can enter personal term cover and employer cover separately so you see how vulnerable your family would be between jobs.",
  },
  {
    question: "What is the 30-day free-look period in Indian life insurance?",
    answer:
      "Under IRDAI's updated Protection of Policyholders' Interests framework (2024), you generally get 30 days from receiving your electronic or physical policy document to review every term, sum assured, and exclusion. If you disagree with any condition, you may request cancellation subject to standard deductions mentioned in your contract.",
  },
  {
    question: "Can my family use this website in Hindi or Gujarati?",
    answer:
      "Yes. Use the language selector in the top bar to switch navigation and Bhasha Assistant responses between English, Hindi (हिन्दी), and Gujarati (ગુજરાતી) so nominees and parents can follow key concepts comfortably.",
  },
  {
    question: "Do I need to upload sensitive documents to try the planner?",
    answer:
      "No. You can run the Protection Gap Planner and FutureLife Simulator without uploading anything. If you choose to test the Policy Decoder or Family Vault, use the built-in illustrative sample PDF first. Uploaded files are kept private and are never placed on a public link.",
  },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const goalItems = [
    {
      label: t.goalEducation,
      caption: t.goalEducationSub,
      icon: GraduationCap,
      href: "/login?next=/app/planner",
      color: "text-[#0F2942] border-[#0F2942]/25 bg-[#EEF2F6]",
    },
    {
      label: t.goalRetirement,
      caption: t.goalRetirementSub,
      icon: Sunset,
      href: "/simulator",
      color: "text-[#087F68] border-[#087F68]/30 bg-[#E7F4EF]",
    },
    {
      label: t.goalSecurity,
      caption: t.goalSecuritySub,
      icon: ShieldCheck,
      href: "/login?next=/app/planner",
      color: "text-[#15803D] border-[#15803D]/30 bg-[#DCFCE7]/70",
    },
    {
      label: t.goalProtection,
      caption: t.goalProtectionSub,
      icon: HeartHandshake,
      href: "/login?next=/app/vault",
      color: "text-[#0D7A6E] border-[#0D7A6E]/30 bg-[#E6F4F2]",
    },
    {
      label: t.goalHome,
      caption: t.goalHomeSub,
      icon: Home,
      href: "/login?next=/app/planner",
      color: "text-[#0F2942] border-[#0F2942]/25 bg-[#EEF2F6]",
    },
  ];
  const activeSlide = HERO_SLIDES[slideIdx] ?? HERO_SLIDES[0]!;
  const sample = calculateProtectionGap(DEMO_PERSONA_INPUTS);
  const coveredPct =
    sample.netRequirement > 0
      ? Math.min(100, Math.round((sample.existingCoverTotal / sample.netRequirement) * 100))
      : 100;

  const featuredGuides = ARTICLES.slice(0, 3);

  const modules = [
    {
      href: "/login?next=/app/planner",
      icon: Calculator,
      title: "Protection Gap Planner",
      description:
        "Break down liabilities, inflation-adjusted future living expenses, and education goals with editable assumptions in under two minutes.",
    },
    {
      href: "/simulator",
      icon: LineChart,
      title: "FutureLife Simulator",
      description:
        "Compare Scenario A against Scenario B to see how many years a household corpus could last under different inflation and return assumptions.",
    },
    {
      href: "/login?next=/app/assistant",
      icon: Languages,
      title: "Bhasha Assistant (EN / HI / GU)",
      description:
        "Ask plain-language questions about sum assured, free-look windows, waiting periods, and nominees with clear source citations.",
    },
    {
      href: "/login?next=/app/decoder",
      icon: FileSearch,
      title: "Policy PDF Decoder",
      description:
        "Upload a policy PDF to extract key terms with exact page references and honest 'Not found' flags where text is missing.",
    },
    {
      href: "/login?next=/app/vault",
      icon: FolderLock,
      title: "Family Vault",
      description:
        "Store policy copies privately with short-lived signed download links, categories, search, and upcoming renewal dates.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)]">
      <PublicHeader />

      <main className="flex-1">
        {/* Full-bleed Photographic Hero Carousel */}
        <section
          className="relative w-full h-[460px] sm:h-[520px] lg:h-[560px] overflow-hidden bg-[#0F2942]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-label="Featured highlights"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === slideIdx ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
              aria-hidden={idx !== slideIdx}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className="w-full h-full object-cover object-top sm:object-center"
              />
              {/* Bottom gradient scrim keeping faces bright and text crisp */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(15,41,66,0.12) 0%, rgba(15,41,66,0.28) 42%, rgba(15,41,66,0.88) 100%)",
                }}
              />
            </div>
          ))}

          {/* Centered hero copy anchored cleanly in lower half */}
          <div className="relative z-20 h-full container-page flex flex-col items-center justify-end text-center pb-20 sm:pb-22">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#9FE3DA] mb-2 drop-shadow">
              {slideIdx === 0 ? t.heroEyebrow : activeSlide.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.15] drop-shadow-sm">
              {slideIdx === 0 ? t.heroTitle : activeSlide.headline}
            </h1>
            <p className="text-sm sm:text-base text-white/90 max-w-2xl mt-3 leading-relaxed">
              {slideIdx === 0 ? t.heroSubtitle : activeSlide.subline}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={activeSlide.ctaHref}
                className="inline-flex items-center gap-2 rounded-[6px] bg-[#087F68] hover:bg-[#066956] text-white font-semibold text-sm px-5 h-10 transition-colors shadow"
              >
                {slideIdx === 0 ? t.heroPrimaryCta : activeSlide.ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 rounded-[6px] bg-white/15 hover:bg-white/25 border border-white/40 text-white font-semibold text-sm px-5 py-2.5 backdrop-blur-sm transition-colors"
              >
                {t.heroSecondaryCta}
              </Link>
            </div>

            <div className="mt-5 flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIdx}
                  aria-label={`Show slide ${idx + 1}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2 rounded-[4px] transition-all cursor-pointer ${
                    idx === slideIdx ? "w-7 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            className="hidden sm:inline-flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-[6px] bg-[#0F2942]/50 hover:bg-[#0F2942]/80 text-white border border-white/20 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            className="hidden sm:inline-flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-[6px] bg-[#0F2942]/50 hover:bg-[#0F2942]/80 text-white border border-white/20 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </section>

        {/* Elevated White Life-Goals Strip */}
        <section className="relative z-30 container-page -mt-12">
          <div className="bg-white rounded-[8px] border border-[var(--color-border)] shadow-md px-5 py-7 sm:px-8 sm:py-8">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-[var(--color-teal)] mb-6">
              {t.goalStripHeading}
            </p>

            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute left-14 right-14 top-9 border-t-2 border-dashed border-[var(--color-border)] z-0"
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 relative z-10">
                {goalItems.map((goal) => {
                  const Icon = goal.icon;
                  return (
                    <Link
                      key={goal.label}
                      href={goal.href}
                      className="group flex flex-col items-center text-center gap-2.5"
                    >
                      <span
                        className={`w-[72px] h-[72px] rounded-full border-2 flex items-center justify-center transition-transform group-hover:-translate-y-0.5 bg-white ${goal.color}`}
                      >
                        <Icon className="w-7 h-7" strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="text-sm font-bold text-[var(--color-navy)] group-hover:text-[var(--color-teal)] transition-colors leading-tight">
                        {goal.label}
                      </span>
                      <span className="text-[11px] text-[var(--color-text-muted)] leading-snug max-w-[140px]">
                        {goal.caption}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works in 3 Simple Steps */}
        <section className="container-page py-14 border-b border-[var(--color-border)]">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
              Simple 3-step journey
            </p>
            <h2 className="text-2xl font-bold text-[var(--color-navy)] mt-1">
              From confusion to a clear family protection plan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Map your obligations",
                body: "Enter household living expenses, active home or vehicle loans, children's education goals, and existing savings in plain INR.",
              },
              {
                step: "02",
                title: "Review your gap & runway",
                body: "Adjust inflation, expected return, and support years live to see how long your family's corpus lasts under Scenario A vs Scenario B.",
              },
              {
                step: "03",
                title: "Decode & organise policies",
                body: "Check key contract clauses like free-look period and waiting periods, ask questions in EN/HI/GU, and keep renewal dates ready in your Vault.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="border-t-2 border-[var(--color-navy)] pt-4 space-y-2"
              >
                <span className="text-xs font-extrabold tracking-widest text-[var(--color-teal)] tabular-nums">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-bold text-[var(--color-navy)]">{item.title}</h3>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Sample Breakdown + Five Focused Tools */}
        <section className="container-page py-14 border-b border-[var(--color-border)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                  Explore the workspace
                </p>
                <h2 className="text-2xl font-bold text-[var(--color-navy)] mt-1">
                  Everything you need before choosing a policy
                </h2>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                  Every calculation and document stays linked to your private account.
                </p>
              </div>

              <div className="divide-y divide-[var(--color-border)] surface-panel overflow-hidden bg-white">
                {modules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      className="group flex items-start gap-4 px-5 py-4 hover:bg-[var(--color-canvas)] transition-colors"
                    >
                      <div className="w-9 h-9 rounded-[6px] bg-[var(--color-subtle)] text-[var(--color-navy)] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-[var(--color-navy)] group-hover:text-[var(--color-teal)] transition-colors">
                          {mod.title}
                        </h3>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-0.5 leading-relaxed">
                          {mod.description}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-navy)] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="surface-panel p-6 bg-white space-y-4">
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--color-border)]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      Example family calculation
                    </p>
                    <h2 className="text-base font-bold text-[var(--color-navy)] mt-0.5">
                      Salaried Household (Age 34, 3 Dependents)
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-[4px] bg-[var(--color-amber-soft)] text-[var(--color-amber)] border border-amber-200 shrink-0">
                    Illustrative
                  </span>
                </div>

                <dl className="divide-y divide-[var(--color-border)] text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Home loan & liabilities</dt>
                    <dd className="font-semibold tabular-nums text-[var(--color-navy)]">
                      {formatINR(sample.liabilitiesTotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">
                      Future expenses (PV, {sample.assumptionsUsed.yearsOfSupport} yrs)
                    </dt>
                    <dd className="font-semibold tabular-nums text-[var(--color-navy)]">
                      {formatINR(sample.futureExpensesPV)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Education & goals</dt>
                    <dd className="font-semibold tabular-nums text-[var(--color-navy)]">
                      {formatINR(sample.goalsTotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Less savings & investments</dt>
                    <dd className="font-semibold tabular-nums text-[var(--color-forest)]">
                      - {formatINR(sample.resourcesTotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Less existing life cover</dt>
                    <dd className="font-semibold tabular-nums text-[var(--color-forest)]">
                      - {formatINR(sample.existingCoverTotal)}
                    </dd>
                  </div>
                </dl>

                <div className="pt-4 border-t border-[var(--color-border)] space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                      Estimated gap
                    </span>
                    <span className="text-2xl font-extrabold tabular-nums text-[var(--color-navy)]">
                      {formatINR(sample.protectionGap)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-[4px] bg-[var(--color-amber-soft)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-teal)] gap-bar-fill"
                      style={{ width: `${coveredPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-[var(--color-text-muted)] tabular-nums">
                    <span>Existing cover: {coveredPct}%</span>
                    <span>Unmet gap: {Math.max(0, 100 - coveredPct)}%</span>
                  </div>

                  <Link href="/login?next=/app/planner" className="btn-primary w-full mt-2">
                    Calculate your own gap <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Key Policyholder Facts Band (real public standards) */}
        <section className="bg-[var(--color-navy)] text-white py-12">
          <div className="container-page">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9FE3DA]">
                  Know your policyholder basics
                </p>
                <h2 className="text-2xl font-bold text-white mt-1">
                  Four things every Indian buyer should verify
                </h2>
              </div>
              <Link href="/learn" className="text-xs font-semibold text-[#9FE3DA] hover:underline">
                Read full IRDAI-aligned guides
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  stat: "30 Days",
                  title: "Free-look window",
                  detail: "Standard review period to cancel a new life policy under IRDAI's 2024 framework.",
                },
                {
                  stat: "Section 39",
                  title: "Beneficial nominee",
                  detail: "Naming spouse, parents, or children helps streamline future claim settlements.",
                },
                {
                  stat: "12 Months",
                  title: "Standard clause check",
                  detail: "Always inspect waiting periods, revival terms, and exclusions in page 1-2 of the schedule.",
                },
                {
                  stat: "3 Languages",
                  title: "EN, HI & GU literacy",
                  detail: "Review protection concepts together in English, Hindi, or Gujarati with your family.",
                },
              ].map((fact) => (
                <div key={fact.title} className="border-t border-white/25 pt-4 space-y-1.5">
                  <p className="text-2xl font-extrabold text-[#9FE3DA] tabular-nums">{fact.stat}</p>
                  <h3 className="text-sm font-bold text-white">{fact.title}</h3>
                  <p className="text-xs text-white/75 leading-relaxed">{fact.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Educational Guides from Learn Hub */}
        <section className="container-page py-14 border-b border-[var(--color-border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                Learn Hub
              </p>
              <h2 className="text-2xl font-bold text-[var(--color-navy)] mt-1">
                Plain-language guides for first-time buyers
              </h2>
            </div>
            <Link href="/learn" className="btn-secondary !text-xs !py-2 shrink-0">
              <BookOpen className="w-3.5 h-3.5" /> View all guides
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredGuides.map((article) => (
              <Link
                key={article.slug}
                href={`/learn/${article.slug}`}
                className="group surface-panel bg-white p-6 flex flex-col justify-between gap-4 hover:border-[var(--color-teal)] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                    <span className="font-semibold text-[var(--color-teal)]">{article.category}</span>
                    <span>|</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {article.readingTimeMinutes} min read
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--color-navy)] group-hover:text-[var(--color-teal)] transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {article.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-navy)] group-hover:text-[var(--color-teal)]">
                  Read guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section className="container-page py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-teal)]">
                Common questions
              </p>
              <h2 className="text-2xl font-bold text-[var(--color-navy)]">
                Frequently asked questions
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Straight answers about how JEEVAN360 works and how life insurance fundamentals apply
                in India.
              </p>
              <div className="pt-2">
                <Link href="/contact" className="text-sm font-semibold text-[var(--color-teal)] hover:underline inline-flex items-center gap-1">
                  Have another question? Contact us <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 divide-y divide-[var(--color-border)] surface-panel bg-white overflow-hidden">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[var(--color-canvas)] transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-bold text-[var(--color-navy)]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--color-text-muted)] shrink-0 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA Strip */}
        <section className="border-t border-[var(--color-border)] bg-white py-12">
          <div className="container-page flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-xl">
              <h2 className="text-2xl font-bold text-[var(--color-navy)]">
                Ready to estimate your family&apos;s real protection gap?
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Complete the 3-step planner in under two minutes with zero sales calls or insurer
                login required.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/login?next=/app/planner" className="btn-accent">
                Start protection planner <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/register" className="btn-secondary">
                Create free account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
