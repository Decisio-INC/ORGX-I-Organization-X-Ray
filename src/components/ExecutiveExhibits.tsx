"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X } from "lucide-react";

interface ModuleSpec {
  id: string;
  pillar: string;
  name: string;
  href: string;
  includedIn: string;
  summary: string;
  executiveQuestion: string;
  inputs: string[];
  mechanics: string;
  deliverables: string[];
}

const MODULE_SPECS: ModuleSpec[] = [
  {
    id: "hc",
    pillar: "I. Diagnose",
    name: "ORGX Free Health Check",
    href: "/health-check",
    includedIn: "$0 · 5-Minute Acquisition Diagnostic",
    summary:
      "Fast 12-question check delivering your preliminary score, top 3 friction signals, and 1 priority action.",
    executiveQuestion:
      "Where are our earliest scaling bottlenecks emerging right now before they compound?",
    inputs: [
      "12 fast indicators across all 6 organizational dimensions",
      "Company headcount band & industry context",
    ],
    mechanics:
      "Deterministic baseline rules surface your 3 sharpest friction signals and dynamically frame what deeper root-cause diagnostics can uncover.",
    deliverables: [
      "Preliminary Health Score & Maturity Indicator",
      "Personalized Mini-Dashboard & Text Summary",
    ],
  },
  {
    id: "orgx",
    pillar: "I. Diagnose",
    name: "ORGX Deep Diagnostic",
    href: "/auth/sign-up?plan=deep_diagnostic",
    includedIn: "$499 one-time · ORGX Deep Diagnostic",
    summary:
      "Flagship 36–42 indicator audit quantifying structural drag, decision latency, and AI readiness.",
    executiveQuestion:
      "Where is our operating model losing velocity as we scale, and which shifts unlock flow in 30/60/90 days?",
    inputs: [
      "Company stage, headcount band, operating topology",
      "Adaptive 6-dimension executive intake (~18 min, save/resume)",
    ],
    mechanics:
      "Deterministic versioned rules compute 0–100 scores and detect structural contradictions; bounded specialist agents synthesize evidence-linked findings tagged Fact, Inference, or Hypothesis.",
    deliverables: [
      "Interactive Diagnostic Dashboard",
      "Executive PDF Report (15–25p)",
      "12–16 Slide Boardroom PowerPoint",
      "Target Operating Model & 30/60/90-Day Roadmap",
    ],
  },
  {
    id: "radar",
    pillar: "I. Diagnose",
    name: "Future of Work Radar",
    href: "/radar",
    includedIn: "$299/mo ORGX Intelligence · $2,990/yr",
    summary:
      "Continuous strategic foresight tracking emerging agentic operating models and management practices.",
    executiveQuestion:
      "Which emerging human-agent org practices and automation benchmarks matter most for our industry horizon?",
    inputs: [
      "Organization sector & operating-model context",
      "Foresight signal taxonomy across 9 domains",
    ],
    mechanics:
      "Monitors structural shifts, filters noise from verifiable enterprise cases, and synthesizes executive briefings tailored to your company stage.",
    deliverables: [
      "Tagged Foresight Signal Radar",
      "Executive Synthesis Briefings",
    ],
  },
  {
    id: "media",
    pillar: "I. Diagnose",
    name: "Video-to-Intelligence",
    href: "/media-intelligence",
    includedIn: "ORGX Intelligence ($299/mo) & Transformation ($999/mo)",
    summary:
      "Converts executive briefings, webinars, and leadership talks into structured organizational takeaways.",
    executiveQuestion:
      "What operational friction, strategic thesis, and concrete next actions are buried in our leadership recordings?",
    inputs: [
      "Authorized media transcript & rights confirmation",
      "Organization strategic context",
    ],
    mechanics:
      "Enforces explicit content-rights attestation prior to extraction; distills frameworks, strategic angles, and organizational implications.",
    deliverables: [
      "Structured Intelligence Brief",
      "Markdown, JSON, PDF & PPTX Exports",
    ],
  },
  {
    id: "readiness",
    pillar: "II. Architect",
    name: "AI Readiness Audit",
    href: "/ai-readiness",
    includedIn: "Included from Deep Diagnostic ($499) & Intelligence ($299/mo)",
    summary:
      "Five-pillar evaluation of data hygiene, workflow standardization, governance, and pilot readiness.",
    executiveQuestion:
      "Are our workflows standardized and governed enough for AI agents, or would automation amplify chaos?",
    inputs: [
      "Data availability, process documentation, exception controls",
      "Security, privacy, and human-oversight posture",
    ],
    mechanics:
      "Deterministic scoring across five readiness pillars automatically flags governance blockers and generates bounded pilot blueprints.",
    deliverables: [
      "Readiness Maturity Band & Blocker Flags",
      "Bounded Pilot Governance Charter",
    ],
  },
  {
    id: "designer",
    pillar: "II. Architect",
    name: "AI Organization Designer",
    href: "/org-designer",
    includedIn: "Included in ORGX Transformation ($999/mo) & Partners",
    summary:
      "Generates target operating topologies, span-of-control shifts, and explicit decision-right charters.",
    executiveQuestion:
      "How should we reorganize teams, decision rights, and human-agent responsibilities for our next growth stage?",
    inputs: [
      "Baseline ORGX score & headcount scaling targets",
      "Desired balance between autonomy and compliance",
    ],
    mechanics:
      "Synthesizes three distinct structural options (Modular Pods, Hybrid Core-Periphery, Agent-Assisted Network) with transition trade-offs.",
    deliverables: [
      "3 Comparative Operating-Model Topologies",
      "Role & Decision-Right Shift Matrix",
    ],
  },
  {
    id: "team-sim",
    pillar: "II. Architect",
    name: "Human-Agent Team Simulator",
    href: "/team-simulator",
    includedIn: "Included in ORGX Transformation ($999/mo) & Partners",
    summary:
      "Stress-tests human-agent supervision ratios, reviewer queues, and escalation throughput.",
    executiveQuestion:
      "At what ratio of autonomous agents per human reviewer does our QA review queue collapse into a new bottleneck?",
    inputs: [
      "Human squad headcount & reviewer capacity",
      "Agent concurrency, exception rate, verification SLA",
    ],
    mechanics:
      "Deterministic queueing calculations detect reviewer saturation thresholds before deployment, paired with agentic workflow mitigation design.",
    deliverables: [
      "Throughput & Saturation Curve Metrics",
      "Supervision Guardrail Recommendations",
    ],
  },
  {
    id: "roi",
    pillar: "III. Quantify",
    name: "AI Automation ROI Calculator",
    href: "/roi-calculator",
    includedIn: "Included in Deep Diagnostic ($499) & Transformation ($999/mo)",
    summary:
      "Deterministic unit-economics modeling across payback period, sensitivity bands, and risk-adjusted ROI.",
    executiveQuestion:
      "What is the real payback period once implementation overhead, token cost, and error remediation are priced in?",
    inputs: [
      "Workflow volume, loaded FTE cost, setup & run costs",
      "Expected accuracy & failure-rework assumptions",
    ],
    mechanics:
      "Pure arithmetic engine computes conservative, base, and upside cases and explicitly flags negative-ROI or fragile payback initiatives.",
    deliverables: [
      "Risk-Adjusted ROI & Payback Period",
      "Sensitivity Scenario Breakdown",
    ],
  },
  {
    id: "futures",
    pillar: "III. Quantify",
    name: "Strategic Futures Simulator",
    href: "/futures-simulator",
    includedIn: "Included in ORGX Transformation ($999/mo) & Partners",
    summary:
      "Scenario-planning engine testing organizational resilience under macro, competitive, and AI shocks.",
    executiveQuestion:
      "Which structural weaknesses break first under rapid AI commoditization, talent compression, or demand volatility?",
    inputs: [
      "Current organizational adaptability & margin buffers",
      "Macro & technological disruption parameters",
    ],
    mechanics:
      "Models four structured strategic scenarios deterministically, pairing stress indices with contingency governance triggers.",
    deliverables: [
      "4-Scenario Strategic Resilience Matrix",
      "Early-Warning Triggers & Contingency Playbook",
    ],
  },
];

export function IntelligenceSuiteWithModals() {
  const [activeModule, setActiveModule] = useState<ModuleSpec | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeModule) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeModule]);

  const pillars = ["I. Diagnose", "II. Architect", "III. Quantify"];

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        {pillars.map((pillar) => {
          const mods = MODULE_SPECS.filter((m) => m.pillar === pillar);
          return (
            <div
              key={pillar}
              className="bg-white border border-[#E2DFD6] border-t-2 border-t-[#12151C] p-6 space-y-4 orgx-card"
            >
              <h3 className="text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822] border-b border-[#E2DFD6] pb-3">
                {pillar}
              </h3>
              <ul className="space-y-2.5">
                {mods.map((mod) => (
                  <li key={mod.id}>
                    <button
                      type="button"
                      onClick={() => setActiveModule(mod)}
                      className="w-full text-left p-3 border border-transparent hover:border-[#E2DFD6] hover:bg-[#F8F8F5] transition-colors cursor-pointer group space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#12151C] group-hover:text-[#8F6822]">
                          {mod.name}
                        </span>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F6822] opacity-80 group-hover:opacity-100 shrink-0">
                          Details →
                        </span>
                      </div>
                      <p className="text-xs text-[#333842] leading-relaxed">
                        {mod.summary}
                      </p>
                      <p className="font-mono text-[10px] text-[#5A606B] font-semibold">
                        {mod.includedIn}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Executive Feature Modal */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setActiveModule(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setActiveModule(null);
        }}
        aria-labelledby="modal-module-title"
        className="orgx-modal m-auto max-w-2xl w-[92vw] bg-white text-[#12151C] border border-[#E2DFD6] p-0 shadow-2xl"
      >
        {activeModule && (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2DFD6] pb-4">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#8F6822]">
                  {activeModule.pillar} · {activeModule.includedIn}
                </p>
                <h3
                  id="modal-module-title"
                  className="font-serif text-2xl font-bold text-[#12151C] mt-1"
                >
                  {activeModule.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                aria-label="Close modal"
                className="w-10 h-10 border border-[#E2DFD6] text-[#333842] hover:bg-[#F1EFE9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-[#F8F8F5] border-l-2 border-[#A87D2D] px-4 py-3">
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8F6822] mb-1">
                Executive Decision Question
              </p>
              <p className="text-sm font-medium text-[#12151C] leading-relaxed italic">
                “{activeModule.executiveQuestion}”
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="bg-[#F1EFE9] border border-[#E2DFD6] p-4 space-y-2">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A606B]">
                  Required Inputs
                </p>
                <ul className="space-y-1.5 text-xs text-[#333842]">
                  {activeModule.inputs.map((inp) => (
                    <li key={inp} className="flex items-start gap-2">
                      <span className="text-[#8F6822] font-bold">·</span>
                      <span>{inp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#F1EFE9] border border-[#E2DFD6] p-4 space-y-2">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A606B]">
                  Deliverables &amp; Outputs
                </p>
                <ul className="space-y-1.5 text-xs text-[#333842]">
                  {activeModule.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#1F4D3F] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#5A606B]">
                Analytical Method
              </p>
              <p className="text-sm text-[#333842] leading-relaxed">
                {activeModule.mechanics}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#E2DFD6]">
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                className="orgx-btn-outline"
              >
                Close
              </button>
              <Link
                href={activeModule.href}
                onClick={() => setActiveModule(null)}
                className="orgx-btn-gold inline-flex items-center gap-2"
              >
                Open {activeModule.name}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
