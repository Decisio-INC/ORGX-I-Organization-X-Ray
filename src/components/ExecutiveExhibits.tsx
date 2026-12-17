"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X } from "lucide-react";

interface ModuleSpec {
  code: string;
  pillar: string;
  name: string;
  href: string;
  summary: string;
  executiveQuestion: string;
  inputs: string[];
  mechanics: string;
  deliverables: string[];
}

const MODULE_SPECS: ModuleSpec[] = [
  {
    code: "01",
    pillar: "I. Diagnose",
    name: "ORGX — Organization X-Ray",
    href: "/auth/sign-up",
    summary:
      "Baseline 6-dimension diagnostic quantifying structural friction, decision latency, and AI readiness.",
    executiveQuestion:
      "Where is our operating model losing velocity as we scale, and which structural shifts unlock flow in 30/60/90 days?",
    inputs: [
      "Company stage, headcount band, operating topology",
      "Adaptive 6-dimension executive intake (~18 min, save/resume)",
    ],
    mechanics:
      "Deterministic versioned TypeScript rules compute 0–100 scores and detect structural contradictions; bounded specialist agents synthesize evidence-linked findings tagged Fact, Inference, or Hypothesis.",
    deliverables: [
      "Interactive Diagnostic Dashboard",
      "Executive PDF Briefing (15–25p)",
      "15-Slide Boardroom PowerPoint",
      "Canonical Diagnostic JSON (SHA-256)",
    ],
  },
  {
    code: "02",
    pillar: "I. Diagnose",
    name: "Future of Work Radar",
    href: "/radar",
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
    code: "03",
    pillar: "I. Diagnose",
    name: "Video-to-Intelligence",
    href: "/media-intelligence",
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
    code: "04",
    pillar: "II. Architect",
    name: "AI Readiness Audit",
    href: "/ai-readiness",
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
    code: "05",
    pillar: "II. Architect",
    name: "AI Organization Designer",
    href: "/org-designer",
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
    code: "06",
    pillar: "II. Architect",
    name: "Human-Agent Team Simulator",
    href: "/team-simulator",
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
    code: "07",
    pillar: "III. Quantify",
    name: "AI Automation ROI Calculator",
    href: "/roi-calculator",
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
    code: "08",
    pillar: "III. Quantify",
    name: "Strategic Futures Simulator",
    href: "/futures-simulator",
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
              className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] border-t-2 border-t-[var(--brand-blue)] rounded-lg p-6 space-y-4"
            >
              <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--brand-blue)] font-semibold border-b border-[var(--border-hairline)] pb-3">
                {pillar}
              </h3>
              <ul className="space-y-2.5">
                {mods.map((mod) => (
                  <li key={mod.code}>
                    <button
                      type="button"
                      onClick={() => setActiveModule(mod)}
                      className="w-full text-left p-3 rounded-md border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-xs text-[var(--ink-muted)]">
                            {mod.code}
                          </span>
                          <span className="text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-blue)]">
                            {mod.name}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] uppercase text-[var(--brand-blue)] opacity-75 group-hover:opacity-100">
                          Details →
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed pl-6 mt-1">
                        {mod.summary}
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
        className="orgx-modal m-auto max-w-2xl w-[92vw] rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-hairline)] p-0 shadow-2xl"
      >
        {activeModule && (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--brand-blue)] font-semibold">
                  Module {activeModule.code} · {activeModule.pillar}
                </p>
                <h3
                  id="modal-module-title"
                  className="font-serif text-2xl font-semibold text-[var(--ink-primary)] mt-1"
                >
                  {activeModule.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                aria-label="Close feature specification"
                className="p-2 rounded-md border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-[var(--bg-canvas)] border-l-2 border-[var(--brand-blue)] px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--brand-blue)] font-semibold mb-1">
                Executive Decision Question
              </p>
              <p className="text-sm font-medium text-[var(--ink-primary)] leading-relaxed">
                “{activeModule.executiveQuestion}”
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md p-4 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Required Inputs
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  {activeModule.inputs.map((inp) => (
                    <li key={inp} className="flex items-start gap-2">
                      <span className="text-[var(--brand-blue)] font-bold">·</span>
                      <span>{inp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-md p-4 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  Deliverables & Exports
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)]">
                  {activeModule.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                Analytical & Agent Architecture
              </p>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {activeModule.mechanics}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => setActiveModule(null)}
                className="px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Close
              </button>
              <Link
                href={activeModule.href}
                onClick={() => setActiveModule(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--brand-blue)] hover:bg-[var(--brand-blue-hover)] rounded-md transition-colors"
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
