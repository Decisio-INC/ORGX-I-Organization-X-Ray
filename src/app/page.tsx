import Link from "next/link";
import { DIMENSION_KEYS, DIMENSION_METADATA, DimensionKey } from "@/lib/domain/types";
import { IntelligenceSuiteWithModals } from "@/components/ExecutiveExhibits";

const SERVICE_SIX_COLORS: Record<DimensionKey, { bg: string; label: string }> = {
  structure: { bg: "#12151C", label: "Dimension I" },
  decision_making: { bg: "#6B4E1B", label: "Dimension II" },
  collaboration: { bg: "#1F4D3F", label: "Dimension III" },
  operational_flow: { bg: "#2D2638", label: "Dimension IV" },
  adaptability: { bg: "#3B4236", label: "Dimension V" },
  ai_readiness: { bg: "#4E3620", label: "Dimension VI" },
};

const SPECIMEN_SCORES = [
  { label: "Structure & Span Clarity", score: 76, tag: "Established" },
  { label: "Decision Rights & Velocity", score: 44, tag: "Friction Point" },
  { label: "Cross-Functional Alignment", score: 63, tag: "Established" },
  { label: "Operational Flow & Cadence", score: 54, tag: "Developing" },
  { label: "Adaptive Resilience", score: 78, tag: "Advanced" },
  { label: "AI & Agent Readiness", score: 41, tag: "Critical Gate" },
];

const VALUE_CHAIN_STAGES = [
  {
    code: "01",
    name: "Capture",
    verb: "Free Health Check",
    detail:
      "Five-minute 12-question baseline isolating your preliminary score, top 3 friction signals, and immediate next move.",
  },
  {
    code: "02",
    name: "Diagnose",
    verb: "Deep X-Ray ($499)",
    detail:
      "Adaptive 36–42 indicator diagnostic uncovering root-cause contradictions, founder approval bottlenecks, and governance gaps.",
  },
  {
    code: "03",
    name: "Deliver",
    verb: "Board Artifacts",
    detail:
      "Interactive X-Ray dashboard, 15–25p PDF briefing, 15-slide PowerPoint deck, and 30/60/90-day roadmap.",
  },
  {
    code: "04",
    name: "Retain",
    verb: "Intelligence ($299/mo)",
    detail:
      "Longitudinal telemetry, 3 deep refreshes per year, score-delta tracking, and continuous Work Radar foresight.",
  },
  {
    code: "05",
    name: "Transform",
    verb: "Redesign ($999/mo)",
    detail:
      "AI Organization Designer, Human-Agent Team Simulator, Automation ROI Calculator, and Strategic Futures modeling.",
  },
];

const FIVE_OFFERS = [
  {
    badge: "Entry · Acquisition",
    title: "ORGX Free Health Check",
    price: "$0",
    cadence: "5-minute baseline",
    summary:
      "Fast 12-question check across 6 dimensions with preliminary score, top 3 friction signals, and 1 priority action.",
    features: [
      "Preliminary organizational score",
      "6-dimension preview & maturity band",
      "3 principal friction signals",
      "1 priority recommendation & summary",
    ],
    excluded: [
      "No deep 36-question root-cause analysis",
      "No executive PDF or PowerPoint deck",
    ],
    ctaLabel: "Take Free 5-Min Check",
    ctaHref: "/health-check",
    ctaStyle: "outline" as const,
    highlighted: false,
  },
  {
    badge: "Flagship · One-Time",
    title: "ORGX Deep Diagnostic",
    price: "$499",
    cadence: "one-time / org",
    summary:
      "Complete 36–42 indicator X-Ray diagnosing decision bottlenecks, friction maps, AI readiness, and 30/60/90-day roadmap.",
    features: [
      "Full 6-dimension adaptive X-Ray",
      "Decision bottleneck & friction analysis",
      "15–25p PDF + 12–16 slide PowerPoint",
      "Target Operating Model & roadmap",
    ],
    excluded: ["No recurring quarterly refreshes"],
    ctaLabel: "Start Deep Diagnostic",
    ctaHref: "/auth/sign-up?plan=deep_diagnostic",
    ctaStyle: "primary" as const,
    highlighted: false,
  },
  {
    badge: "Most Popular · Recurring",
    title: "ORGX Intelligence",
    price: "$299",
    cadence: "/ month ($2,990/yr)",
    summary:
      "Continuous organizational telemetry: 3 deep refreshes per year, score comparisons, alerts, and Work Radar briefings.",
    features: [
      "Permanent intelligence dashboard",
      "3 deep diagnostic refreshes per year",
      "Longitudinal score comparison & alerts",
      "Future of Work Radar briefings",
    ],
    excluded: ["No multi-model org simulator"],
    ctaLabel: "Subscribe ($299/mo)",
    ctaHref: "/auth/sign-up?plan=intelligence",
    ctaStyle: "gold" as const,
    highlighted: true,
  },
  {
    badge: "Premium Redesign",
    title: "ORGX Transformation",
    price: "$999",
    cadence: "/ month",
    summary:
      "Architect your next operating model with AI Organization Designer, Human-Agent Team Sim, ROI Calc, and Strategic Futures.",
    features: [
      "Everything in ORGX Intelligence",
      "AI Organization Designer & charters",
      "Human-Agent Team & Futures Simulators",
      "Automation ROI & risk modeling",
    ],
    excluded: [],
    ctaLabel: "Start Transformation",
    ctaHref: "/auth/sign-up?plan=transformation",
    ctaStyle: "primary" as const,
    highlighted: false,
  },
  {
    badge: "B2B2B · Consulting & Studios",
    title: "ORGX Partners",
    price: "$499–$2,499",
    cadence: "/ month",
    summary:
      "Multi-client workspaces, comparative benchmarks, and white-label reporting for advisors, accelerators, and venture studios.",
    features: [
      "Starter ($499): up to 5 client orgs",
      "Partner Pro ($999): up to 20 client orgs",
      "White Label ($2,499): up to 100 orgs",
      "Custom branded PDF & PPTX exports",
    ],
    excluded: [],
    ctaLabel: "Explore Partner Plans",
    ctaHref: "/pricing#partners",
    ctaStyle: "outline" as const,
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div>
      {/* HERO — OBSIDIAN & BRUSHED GOLD ARCHITECTURAL SYSTEM */}
      <section className="max-w-[78rem] mx-auto px-5 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0">
            <div className="flex items-center gap-3 mb-5">
              <span className="inline-block w-8 h-[2px] bg-[#A87D2D]" aria-hidden="true" />
              <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-[#8F6822]">
                Organizational Intelligence as a Service
              </p>
            </div>
            <h1 className="font-serif text-3xl sm:text-[46px] font-bold text-[#12151C] leading-[1.09] tracking-tight mb-6">
              See Where Operating Friction Forms. Design Your Next Operating Model.
            </h1>
            <p className="font-serif text-lg sm:text-xl text-[#8F6822] italic mb-5">
              “See what&apos;s broken. Design what comes next.”
            </p>
            <div className="space-y-3 text-base text-[#333842] leading-relaxed max-w-2xl mb-8">
              <p>
                As ventures scale past 15 to 200 people, execution rarely slows
                down from a shortage of talent—it stalls inside invisible approval
                queues, contradictory role charters, cross-functional handoff
                taxes, and unstandardized processes that break when teams introduce
                AI agents prematurely.
              </p>
              <p>
                Begin with our complimentary 5-minute{" "}
                <strong>ORGX Free Health Check ($0)</strong> to benchmark six
                structural dimensions and surface your top three bottlenecks, then
                expand into our deep audit, longitudinal telemetry, and
                operating-model simulation suite—entirely self-service.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/health-check" className="orgx-btn-gold">
                Start Free 5-Min Health Check
              </Link>
              <Link href="/pricing" className="orgx-btn-primary">
                View Plans &amp; Pricing
              </Link>
              <Link href="/sample-report" className="orgx-btn-outline">
                Explore Sample Report
              </Link>
            </div>
          </div>

          {/* Original ORGX Executive X-Ray Blueprint Exhibit */}
          <div className="lg:col-span-5 min-w-0">
            <Link href="/sample-report" className="block no-underline group">
              <div className="bg-white border border-[#E2DFD6] orgx-card overflow-hidden shadow-[0_24px_48px_-12px_rgba(18,21,28,0.12)]">
                <div className="bg-[#12151C] px-5 py-3.5 border-b-2 border-[#A87D2D] flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D9B25F] font-semibold">
                    Specimen · Organization X-Ray Profile
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 bg-[#252B38] text-[#E5E7EB]">
                    Schema v1.1
                  </span>
                </div>

                <div className="p-6 space-y-5">
                  <div className="flex items-end justify-between border-b border-[#E2DFD6] pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#5A606B]">
                        Diagnostic Specimen · Series B SaaS
                      </p>
                      <h2 className="font-serif text-xl font-bold text-[#12151C] mt-1">
                        Composite Velocity Index
                      </h2>
                    </div>
                    <div className="text-right">
                      <span className="font-serif text-3xl font-bold text-[#12151C] tabular-nums">
                        59
                      </span>
                      <span className="text-xs text-[#5A606B] font-mono">/100</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {SPECIMEN_SCORES.map((dim) => (
                      <div key={dim.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#12151C]">
                            {dim.label}
                          </span>
                          <span className="font-mono text-[11px] text-[#5A606B] tabular-nums">
                            {dim.score}/100 · {dim.tag}
                          </span>
                        </div>
                        <div className="h-1.5 bg-[#F1EFE9] overflow-hidden">
                          <div
                            className="h-full"
                            style={{
                              width: `${dim.score}%`,
                              backgroundColor:
                                dim.score < 50
                                  ? "#A87D2D"
                                  : dim.score >= 75
                                  ? "#1F4D3F"
                                  : "#12151C",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-[#F8F8F5] border-l-2 border-[#A87D2D] px-3.5 py-2.5 text-xs text-[#333842]">
                    <span className="font-mono font-bold uppercase text-[#8F6822] text-[10px] tracking-wider block">
                      Structural Contradiction Flagged
                    </span>
                    Declared role clarity (4.2/5) coexists with 68% reversible
                    decisions escalating to founder review.
                  </div>
                </div>

                <div className="px-6 py-3 bg-[#F8F8F5] border-t border-[#E2DFD6] flex items-center justify-between text-[11px] font-mono text-[#5A606B] uppercase tracking-[0.1em]">
                  <span>36–42 Indicators · PDF &amp; 15-Slide PPTX</span>
                  <span className="font-semibold text-[#12151C] group-hover:text-[#8F6822]">
                    Inspect Full Sample →
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* PLATFORM SCOPE STRIP */}
      <section aria-label="Platform scope" className="max-w-[78rem] mx-auto px-5">
        <hr className="orgx-hair" />
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2DFD6] py-8">
          <div className="py-3 sm:py-0 sm:pr-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#12151C]">
              5 Min Free Check
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#5A606B] mt-1">
              Preliminary Score, Top 3 Friction Signals &amp; Priority Action
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:px-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#12151C]">
              6 Core Services
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#5A606B] mt-1">
              From Structural Design &amp; Decision Rights to AI Readiness
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:pl-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#12151C]">
              Zero Retainers
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#5A606B] mt-1">
              Self-Service Stripe Checkout · Instant PDF, PPTX &amp; Dashboard
            </p>
          </div>
        </div>
        <hr className="orgx-hair" />
      </section>

      {/* SIX DISTINCT MINERAL-TONE DIAGNOSTIC SERVICES */}
      <section className="max-w-[78rem] mx-auto px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822]">
              Organizational Service Architecture
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C] mt-1">
              Six Organizational Intelligence Dimensions
            </h2>
            <p className="text-sm text-[#333842] mt-2 leading-relaxed">
              Every diagnostic evaluates your company across six coupled systems—never
              isolated silos—revealing where hierarchy, decision ambiguity, or
              process fragility neutralizes strategic investments.
            </p>
          </div>
          <Link
            href="/product"
            className="text-sm font-semibold text-[#12151C] underline hover:text-[#8F6822]"
          >
            Explore Organization X-Ray →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {DIMENSION_KEYS.map((key) => {
            const dim = DIMENSION_METADATA[key];
            const color = SERVICE_SIX_COLORS[key];
            return (
              <Link
                key={key}
                href="/health-check"
                className="p-5 text-white no-underline flex flex-col justify-between min-h-[205px] orgx-card border border-white/10"
                style={{ backgroundColor: color.bg }}
              >
                <div>
                  <span className="text-[10px] font-mono font-semibold tracking-[0.16em] uppercase text-[#D9B25F]">
                    {color.label}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-white mt-2 leading-snug">
                    {dim.label}
                  </h3>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed line-clamp-3">
                    {dim.description}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-white/20 flex items-center justify-between text-xs text-[#D9B25F]">
                  <span>Diagnose</span>
                  <span>→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* THREE CLIENT BENEFITS + INSTITUTIONAL ADVANTAGE */}
      <section className="border-y border-[#E2DFD6] bg-[#F8F8F5] py-16">
        <div className="max-w-[78rem] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822] mb-2">
              The Problem &amp; Three Core Benefits
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C] leading-tight mb-4">
              Why Founders Replace Protracted Advisory Mandates With ORGX
            </h2>
            <p className="text-sm text-[#333842] leading-relaxed mb-4">
              Conventional organizational reviews require months of stakeholder
              interviews, opaque scoring heuristics, and six-figure retainers. By
              the time a slide deck arrives, operating priorities have shifted.
            </p>
            <p className="text-sm text-[#333842] leading-relaxed mb-6">
              ORGX separates deterministic rules from AI synthesis: versioned code
              scores your operating posture objectively while bounded specialist
              agents link every recommendation strictly to observed facts and
              stated assumptions.
            </p>
            <Link href="/health-check" className="orgx-btn-primary">
              Run 5-Min Free Health Check
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="border border-[#E2DFD6] bg-white p-6 orgx-card">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822] mb-2">
                Benefit · Speed &amp; Precision
              </p>
              <h3 className="font-serif text-lg font-bold text-[#12151C] mb-2">
                Expose Bottlenecks in Minutes
              </h3>
              <p className="text-sm text-[#333842] leading-relaxed">
                Isolate where reversible decisions stall behind founder sign-off
                and quantify hidden cross-functional coordination overhead before
                hiring another management layer.
              </p>
            </div>
            <div className="border border-[#E2DFD6] bg-white p-6 orgx-card">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822] mb-2">
                Benefit · Safe AI Adoption
              </p>
              <h3 className="font-serif text-lg font-bold text-[#12151C] mb-2">
                Never Automate Chaos
              </h3>
              <p className="text-sm text-[#333842] leading-relaxed">
                Distinguish processes ready for bounded autonomous agents from
                fragmented workflows requiring clear data ownership and review
                gates first.
              </p>
            </div>
            <div className="border border-[#E2DFD6] bg-white p-6 orgx-card">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822] mb-2">
                Benefit · Board Deliverables
              </p>
              <h3 className="font-serif text-lg font-bold text-[#12151C] mb-2">
                Evidence-Traceable Execution
              </h3>
              <p className="text-sm text-[#333842] leading-relaxed">
                Separate observed Fact, Inference, and Hypothesis across your
                interactive dashboard, 15–25p PDF brief, and 15-slide PowerPoint
                deck.
              </p>
            </div>
            <div className="border border-[#E2DFD6] bg-white p-6 orgx-card">
              <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822] mb-2">
                Method · Self-Service
              </p>
              <h3 className="font-serif text-lg font-bold text-[#12151C] mb-2">
                Email Workspace &amp; Stripe Licensing
              </h3>
              <p className="text-sm text-[#333842] leading-relaxed">
                Start with the complimentary baseline check, create an isolated
                company workspace, and activate deeper capabilities instantly via
                Stripe Checkout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* THE ORGX VALUE CHAIN FRAMEWORK */}
      <section className="bg-[#F1EFE9] border-b border-[#E2DFD6] py-16">
        <div className="max-w-[78rem] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822] mb-2">
              Capture. Diagnose. Transform.
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C] mb-4">
              The Complete ORGX Value Chain
            </h2>
            <p className="text-sm text-[#333842] leading-relaxed mb-5">
              From initial 5-minute friction sensing to longitudinal telemetry and
              human-agent operating-model redesign, every stage feeds a single
              checksummed intelligence model.
            </p>
            <Link
              href="/how-it-works"
              className="text-sm font-semibold text-[#12151C] underline hover:text-[#8F6822]"
            >
              Read full methodology →
            </Link>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
            {VALUE_CHAIN_STAGES.map((stage) => (
              <div
                key={stage.code}
                className="bg-white border border-[#E2DFD6] p-4 min-w-0 orgx-card"
              >
                <p className="text-[11px] font-mono font-bold tracking-[0.14em] text-[#5A606B]">
                  {stage.code}
                </p>
                <h3 className="font-serif text-base font-bold text-[#12151C] mt-1">
                  {stage.name}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8F6822] mb-2">
                  {stage.verb}
                </p>
                <p className="text-xs text-[#333842] leading-relaxed">
                  {stage.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE SUITE CAPABILITY MODALS */}
      <section className="max-w-[78rem] mx-auto px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822]">
              Modular Platform Capabilities
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C] mt-1">
              Inspect Every Module &amp; Deliverable Specification
            </h2>
            <p className="text-sm text-[#333842] mt-2 leading-relaxed">
              Click any analytical tool below to examine required inputs,
              deterministic scoring rules, bounded AI workflows, and executive
              deliverables included at each tier.
            </p>
          </div>
          <Link
            href="/product#suite"
            className="text-sm font-semibold text-[#12151C] underline hover:text-[#8F6822]"
          >
            Full product suite →
          </Link>
        </div>

        <IntelligenceSuiteWithModals />
      </section>

      {/* FIVE STANDARDIZED COMMERCIAL OFFERS */}
      <section id="offers" className="max-w-[78rem] mx-auto px-5 pb-8 pt-6">
        <hr className="orgx-hair mb-12" />
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.16em] text-[#8F6822]">
            Commercial Architecture &amp; Stripe Licensing
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#12151C] mt-1">
            Five Standardized Commercial Tiers
          </h2>
          <p className="text-sm text-[#333842] mt-2 leading-relaxed">
            Begin with the $0 5-Minute Health Check, commission a one-time Deep
            Diagnostic ($499), or upgrade to continuous Intelligence ($299/mo),
            Transformation ($999/mo), or multi-org Partner licensing via Stripe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {FIVE_OFFERS.map((offer) => (
            <article
              key={offer.title}
              className={`flex flex-col justify-between p-5 bg-white orgx-card ${
                offer.highlighted
                  ? "border-2 border-[#A87D2D] shadow-[0_14px_30px_-10px_rgba(168,125,45,0.18)]"
                  : "border border-[#E2DFD6]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#5A606B]">
                    {offer.badge}
                  </span>
                  {offer.highlighted && (
                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.1em] px-2 py-0.5 bg-[#12151C] text-[#D9B25F]">
                      Recurring
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#12151C] leading-snug">
                  {offer.title}
                </h3>
                <div className="mt-3 mb-3 flex items-baseline gap-1.5">
                  <span className="font-serif text-3xl font-bold text-[#12151C] tabular-nums">
                    {offer.price}
                  </span>
                  <span className="text-xs text-[#5A606B]">{offer.cadence}</span>
                </div>
                <p className="text-xs text-[#333842] leading-relaxed mb-4">
                  {offer.summary}
                </p>
                <ul className="space-y-1.5 text-xs text-[#333842] border-t border-[#E2DFD6] pt-3 mb-4">
                  {offer.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-[#8F6822] font-bold" aria-hidden="true">
                        ✓
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {offer.excluded.length > 0 && (
                  <ul className="space-y-1 text-[11px] text-[#5A606B] border-t border-[#E2DFD6] pt-2.5 mb-4">
                    {offer.excluded.map((ex) => (
                      <li key={ex}>· {ex}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-2">
                <Link
                  href={offer.ctaHref}
                  className={
                    offer.ctaStyle === "gold"
                      ? "orgx-btn-gold w-full text-center"
                      : offer.ctaStyle === "primary"
                      ? "orgx-btn-primary w-full text-center"
                      : "orgx-btn-outline w-full text-center"
                  }
                >
                  {offer.ctaLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
