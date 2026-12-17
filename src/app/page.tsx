import Link from "next/link";
import { DIMENSION_KEYS, DIMENSION_METADATA, DimensionKey } from "@/lib/domain/types";
import { IntelligenceSuiteWithModals } from "@/components/ExecutiveExhibits";

const SERVICE_SIX_COLORS: Record<DimensionKey, { bg: string; label: string }> = {
  structure: { bg: "#14253A", label: "Service 01" },
  decision_making: { bg: "#6E1F2A", label: "Service 02" },
  collaboration: { bg: "#30343B", label: "Service 03" },
  operational_flow: { bg: "#1D3B36", label: "Service 04" },
  adaptability: { bg: "#657B8D", label: "Service 05" },
  ai_readiness: { bg: "#5C4326", label: "Service 06" },
};

const VALUE_CHAIN_STAGES = [
  {
    code: "01",
    name: "Capture",
    verb: "Free Health Check",
    detail: "5-minute 12-question baseline isolating initial score and top 3 friction signals.",
  },
  {
    code: "02",
    name: "Diagnose",
    verb: "Deep X-Ray ($499)",
    detail: "36–42 indicator assessment uncovering root-cause contradictions and decision queues.",
  },
  {
    code: "03",
    name: "Deliver",
    verb: "Board Artifacts",
    detail: "Interactive dashboard, 15–25p PDF briefing, 15-slide PowerPoint, and 90-day plan.",
  },
  {
    code: "04",
    name: "Retain",
    verb: "Intelligence ($299/mo)",
    detail: "Continuous telemetry, 3 deep refreshes/year, score diffs, and Radar intelligence.",
  },
  {
    code: "05",
    name: "Transform",
    verb: "Redesign ($999/mo)",
    detail: "AI Organization Designer, Human-Agent Team Simulator, and Strategic Futures.",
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
    ctaStyle: "crimson" as const,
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
      {/* HERO — RRI EDITORIAL PROPORTIONS */}
      <section className="max-w-[78rem] mx-auto px-5 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0">
            <div className="flex items-center gap-3 mb-5">
              <span className="inline-block w-8 h-[2px] bg-[#9E1B1B]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E1B1B]">
                Organizational Intelligence as a Service
              </p>
            </div>
            <h1 className="font-serif text-3xl sm:text-[46px] font-bold text-[#14253A] leading-[1.09] tracking-tight mb-6">
              From Organizational Diagnosis to Continuous Human-Agent Transformation.
            </h1>
            <p className="font-serif text-lg sm:text-xl text-[#14253A] italic mb-4">
              “See what&apos;s broken. Design what comes next.”
            </p>
            <p className="text-base text-[#30343B] leading-relaxed max-w-xl mb-8">
              Between 10 and 200 employees, informal coordination stalls. Begin
              with the 5-minute <strong>ORGX Free Health Check</strong> ($0) to
              surface your top three friction signals, then unlock our deep
              diagnostic and target operating-model intelligence suite without
              retainers.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/health-check" className="rri-btn-crimson">
                Start Free 5-Min Health Check
              </Link>
              <Link href="/pricing" className="rri-btn-primary">
                View Plans &amp; Pricing
              </Link>
              <Link href="/sample-report" className="rri-btn-outline">
                Explore Sample Report
              </Link>
            </div>
          </div>

          {/* Clean Editorial Deliverable Cover Preview Card (RRI Signature Style) */}
          <div className="lg:col-span-5 min-w-0">
            <Link href="/sample-report" className="block no-underline group">
              <div
                className="group relative w-full bg-[#FCFBF8] border border-[#D4CEC2] flex flex-col justify-between overflow-hidden rri-editorial-card min-h-[275px] p-6 sm:p-8 shadow-[0_28px_56px_rgba(20,37,58,0.14)]"
                style={{ borderTopWidth: "8px", borderTopColor: "#6E1F2A" }}
              >
                <div className="relative flex items-center justify-between gap-3 border-b border-[#EAE5DA] pb-3">
                  <span className="inline-flex items-center gap-2.5">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 44 44"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0 block"
                    >
                      <rect x="0" y="0" width="44" height="44" fill="#14253A" />
                      <rect x="0" y="40" width="44" height="4" fill="#9E1B1B" />
                      <text
                        x="22"
                        y="27"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontFamily="Georgia, 'Times New Roman', serif"
                        fontWeight="700"
                        fontSize="18"
                        letterSpacing="-1"
                      >
                        OX
                      </text>
                    </svg>
                    <span className="flex flex-col justify-center gap-[3px]">
                      <span className="font-serif font-bold tracking-tight text-[15px] leading-[0.9] text-[#14253A]">
                        ORGX
                      </span>
                      <span className="font-sans font-bold uppercase text-[#9E1B1B] text-[7.5px] leading-none tracking-[0.22em]">
                        DEEP DIAGNOSTIC
                      </span>
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5 bg-[#EAE5DA] text-[#14253A] shrink-0">
                    Sample Deliverable
                  </span>
                </div>

                <div className="relative my-auto py-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9E1B1B] mb-1.5">
                    Executive X-Ray · Flagship Assessment
                  </p>
                  <h2 className="font-serif font-bold text-[#14253A] leading-tight text-2xl sm:text-[26px]">
                    Decision Latency, Friction &amp; Target Operating Model
                  </h2>
                  <p className="text-xs sm:text-sm text-[#30343B] mt-2.5 leading-relaxed">
                    Evidence-linked findings separating Fact, Inference &amp;
                    Hypothesis—plus a 30/60/90-day roadmap.
                  </p>
                </div>

                <div className="relative flex items-center justify-between border-t border-[#EAE5DA] pt-2.5 text-[10px] text-[#657B8D] uppercase tracking-[0.12em]">
                  <span>15–25p PDF · 15-Slide PPTX</span>
                  <span className="font-semibold text-[#14253A] group-hover:text-[#9E1B1B]">
                    Inspect Sample →
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* PLATFORM SCOPE STRIP */}
      <section aria-label="Platform scope" className="max-w-[78rem] mx-auto px-5">
        <hr className="rri-hair" />
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#DCD6CA] py-8">
          <div className="py-3 sm:py-0 sm:pr-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#14253A]">
              5 Min Free Check
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#657B8D] mt-1">
              Preliminary Score, Top 3 Friction Signals &amp; Priority Action
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:px-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#14253A]">
              6 Core Services
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#657B8D] mt-1">
              From Structural Design &amp; Decision Rights to AI Readiness
            </p>
          </div>
          <div className="py-3 sm:py-0 sm:pl-8">
            <p className="font-serif text-3xl sm:text-4xl font-bold text-[#14253A]">
              Zero Retainers
            </p>
            <p className="text-xs uppercase tracking-[0.12em] text-[#657B8D] mt-1">
              Self-Service Stripe Checkout · Instant PDF, PPTX &amp; Dashboard
            </p>
          </div>
        </div>
        <hr className="rri-hair" />
      </section>

      {/* SIX DISTINCT COLOR-CODED DIAGNOSTIC SERVICE BLOCKS (EXACT RRI PALETTE) */}
      <section className="max-w-[78rem] mx-auto px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#657B8D]">
              Organizational Service Palette
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A] mt-1">
              Six Organizational Intelligence Services
            </h2>
          </div>
          <Link
            href="/product"
            className="text-sm font-semibold text-[#14253A] underline hover:text-[#9E1B1B]"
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
                className="p-5 text-white no-underline flex flex-col justify-between min-h-[195px] rri-editorial-card border border-transparent"
                style={{ backgroundColor: color.bg }}
              >
                <div>
                  <span className="text-[11px] font-semibold tracking-[0.14em] uppercase opacity-80">
                    {color.label}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-white mt-2 leading-snug">
                    {dim.label}
                  </h3>
                  <p className="text-xs text-white/80 mt-2 leading-relaxed line-clamp-3">
                    {dim.description}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-white/25 flex items-center justify-between text-xs opacity-90">
                  <span>Diagnose</span>
                  <span>→</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* THREE CLIENT BENEFITS + INSTITUTIONAL ADVANTAGE */}
      <section className="border-y border-[#DCD6CA] bg-[#FCFBF8] py-16">
        <div className="max-w-[78rem] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B1B] mb-2">
              The Problem &amp; Three Core Benefits
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A] leading-tight mb-4">
              Why Founders Replace Protracted Advisory Mandates With ORGX
            </h2>
            <p className="text-sm text-[#30343B] leading-relaxed mb-6">
              Traditional consulting audits tie up leadership for months and
              cost six figures. ORGX pairs deterministic scoring rules with
              bounded specialist agents so founders diagnose structural drag,
              eliminate approval queues, and sequence AI automation immediately.
            </p>
            <Link href="/health-check" className="rri-btn-primary">
              Run 5-Min Free Health Check
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="border border-[#DCD6CA] bg-white p-6 rri-editorial-card">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B] mb-2">
                Benefit · Speed &amp; Precision
              </p>
              <h3 className="font-serif text-lg font-bold text-[#14253A] mb-2">
                Expose Bottlenecks in Minutes
              </h3>
              <p className="text-sm text-[#30343B] leading-relaxed">
                Identify where reversible decisions stall behind founder sign-off
                and quantify hidden cross-functional coordination overhead.
              </p>
            </div>
            <div className="border border-[#DCD6CA] bg-white p-6 rri-editorial-card">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B] mb-2">
                Benefit · Safe AI Adoption
              </p>
              <h3 className="font-serif text-lg font-bold text-[#14253A] mb-2">
                Never Automate Chaos
              </h3>
              <p className="text-sm text-[#30343B] leading-relaxed">
                Distinguish workflows ready for bounded autonomous agents from
                processes needing standardization and oversight gates first.
              </p>
            </div>
            <div className="border border-[#DCD6CA] bg-white p-6 rri-editorial-card">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B] mb-2">
                Benefit · Board Deliverables
              </p>
              <h3 className="font-serif text-lg font-bold text-[#14253A] mb-2">
                Evidence-Traceable Execution
              </h3>
              <p className="text-sm text-[#30343B] leading-relaxed">
                Separate observed Fact, Inference, and Hypothesis across your
                interactive dashboard, 15–25p PDF, and 15-slide PPTX deck.
              </p>
            </div>
            <div className="border border-[#DCD6CA] bg-white p-6 rri-editorial-card">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B] mb-2">
                Method · Zero Friction
              </p>
              <h3 className="font-serif text-lg font-bold text-[#14253A] mb-2">
                Email Login &amp; Stripe Billing
              </h3>
              <p className="text-sm text-[#30343B] leading-relaxed">
                Start with the free check, register with email &amp; password, and
                upgrade seamlessly via Stripe Checkout as needs evolve.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* THE ORGX VALUE CHAIN FRAMEWORK (RRI WARM STONE SECTION) */}
      <section className="bg-[#F6F4EE] border-b border-[#DCD6CA] py-16">
        <div className="max-w-[78rem] mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B1B] mb-2">
              Capture. Diagnose. Transform.
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A] mb-4">
              The ORGX Value Chain
            </h2>
            <p className="text-sm text-[#30343B] leading-relaxed mb-5">
              From initial 5-minute friction sensing to continuous telemetry and
              operating-model redesign, every stage feeds a single intelligence
              engine.
            </p>
            <Link
              href="/how-it-works"
              className="text-sm font-semibold text-[#14253A] underline hover:text-[#9E1B1B]"
            >
              Read full methodology →
            </Link>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 min-w-0">
            {VALUE_CHAIN_STAGES.map((stage) => (
              <div
                key={stage.code}
                className="bg-white border border-[#DCD6CA] p-4 min-w-0 rri-editorial-card"
              >
                <p className="text-[11px] font-bold tracking-[0.14em] text-[#657B8D]">
                  {stage.code}
                </p>
                <h3 className="font-serif text-base font-bold text-[#14253A] mt-1">
                  {stage.name}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9E1B1B] mb-2">
                  {stage.verb}
                </p>
                <p className="text-xs text-[#30343B] leading-relaxed">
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
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B1B]">
              Platform Capabilities
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A] mt-1">
              Inspect Every Module &amp; Deliverable Specification
            </h2>
          </div>
          <Link
            href="/product#suite"
            className="text-sm font-semibold text-[#14253A] underline hover:text-[#9E1B1B]"
          >
            Full product suite →
          </Link>
        </div>

        <IntelligenceSuiteWithModals />
      </section>

      {/* FIVE STANDARDIZED COMMERCIAL OFFERS (EXACT RRI 5-COLUMN LICENSING GRID) */}
      <section id="offers" className="max-w-[78rem] mx-auto px-5 pb-8 pt-6">
        <hr className="rri-hair mb-12" />
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9E1B1B]">
            Commercial Architecture &amp; Stripe Licensing
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14253A] mt-1">
            Five Standardized Commercial Tiers
          </h2>
          <p className="text-sm text-[#30343B] mt-2 leading-relaxed">
            Begin with the $0 5-Minute Health Check, commission a one-time Deep
            Diagnostic ($499), or upgrade to continuous Intelligence ($299/mo),
            Transformation ($999/mo), or Partner licensing via Stripe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {FIVE_OFFERS.map((offer) => (
            <article
              key={offer.title}
              className={`flex flex-col justify-between p-5 bg-white rri-editorial-card ${
                offer.highlighted
                  ? "border-2 border-[#14253A]"
                  : "border border-[#DCD6CA]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#657B8D]">
                    {offer.badge}
                  </span>
                  {offer.highlighted && (
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] px-2 py-0.5 bg-[#14253A] text-white">
                      Recurring
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#14253A] leading-snug">
                  {offer.title}
                </h3>
                <div className="mt-3 mb-3 flex items-baseline gap-1.5">
                  <span className="font-serif text-3xl font-bold text-[#14253A] tabular-nums">
                    {offer.price}
                  </span>
                  <span className="text-xs text-[#657B8D]">{offer.cadence}</span>
                </div>
                <p className="text-xs text-[#30343B] leading-relaxed mb-4">
                  {offer.summary}
                </p>
                <ul className="space-y-1.5 text-xs text-[#30343B] border-t border-[#EAE5DA] pt-3 mb-4">
                  {offer.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-[#14253A] font-bold" aria-hidden="true">
                        ✓
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {offer.excluded.length > 0 && (
                  <ul className="space-y-1 text-[11px] text-[#657B8D] border-t border-[#EAE5DA] pt-2.5 mb-4">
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
                    offer.ctaStyle === "crimson"
                      ? "rri-btn-crimson w-full text-center"
                      : offer.ctaStyle === "primary"
                      ? "rri-btn-primary w-full text-center"
                      : "rri-btn-outline w-full text-center"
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
