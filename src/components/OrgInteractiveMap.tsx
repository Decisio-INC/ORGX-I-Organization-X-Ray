"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Cpu, GitBranch, ShieldAlert } from "lucide-react";

type ScenarioId = "founder-hub" | "siloed-scale" | "human-agent-mesh";

interface OrgNode {
  id: string;
  label: string;
  short: string;
  x: number;
  y: number;
  latencyHrs: number;
  coordTaxPct: number;
  status: "critical" | "strained" | "optimal";
  signal: string;
  prescription: string;
}

interface OrgEdge {
  from: string;
  to: string;
  congested?: boolean;
}

interface ScenarioConfig {
  id: ScenarioId;
  badge: string;
  title: string;
  headcount: string;
  overallScore: number;
  maturity: string;
  decisionLatency: string;
  coordTax: string;
  aiLeverage: string;
  summary: string;
  dimensions: { label: string; score: number }[];
  nodes: OrgNode[];
  edges: OrgEdge[];
}

const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  "founder-hub": {
    id: "founder-hub",
    badge: "Archetype 01 · Baseline Risk",
    title: "Founder-Hub Bottleneck",
    headcount: "32 employees · Series A",
    overallScore: 48,
    maturity: "Developing",
    decisionLatency: "68 hrs avg",
    coordTax: "34% maker time",
    aiLeverage: "12% standardized",
    summary:
      "78% of cross-functional pricing, hiring, and roadmap escalations route back to the CEO—starving product throughput while operational toil stays manual.",
    dimensions: [
      { label: "Structure", score: 42 },
      { label: "Decisions", score: 31 },
      { label: "Collaboration", score: 54 },
      { label: "Ops Flow", score: 46 },
      { label: "Adaptability", score: 63 },
      { label: "AI Readiness", score: 52 },
    ],
    nodes: [
      {
        id: "ceo",
        label: "Founder / CEO Hub",
        short: "CEO Hub",
        x: 230,
        y: 66,
        latencyHrs: 74,
        coordTaxPct: 44,
        status: "critical",
        signal: "19 reversible operational approvals queued per week.",
        prescription:
          "Delegate Tier-2 pricing & hiring authority via explicit financial guardrails (-62% latency).",
      },
      {
        id: "product",
        label: "Product & R&D",
        short: "Product & R&D",
        x: 92,
        y: 162,
        latencyHrs: 52,
        coordTaxPct: 31,
        status: "strained",
        signal: "Weekly roadmap freezes awaiting executive scope sign-off.",
        prescription:
          "Establish two-way-door squad autonomy with bi-weekly outcome telemetry.",
      },
      {
        id: "gtm",
        label: "Revenue & GTM",
        short: "Revenue & GTM",
        x: 368,
        y: 162,
        latencyHrs: 64,
        coordTaxPct: 36,
        status: "critical",
        signal: "Non-standard deal desk exceptions stall enterprise closes.",
        prescription:
          "Codify discount envelopes and deploy automated quote-validation rules.",
      },
      {
        id: "ops",
        label: "Ops & Finance",
        short: "Ops & Finance",
        x: 112,
        y: 262,
        latencyHrs: 48,
        coordTaxPct: 38,
        status: "strained",
        signal: "Manual board packs and CRM-to-billing reconciliation rework.",
        prescription:
          "Standardize canonical account IDs before automating weekly close reporting.",
      },
      {
        id: "delivery",
        label: "Customer Delivery",
        short: "Delivery",
        x: 348,
        y: 262,
        latencyHrs: 41,
        coordTaxPct: 29,
        status: "strained",
        signal: "Ad-hoc handoffs from sales trigger custom onboarding scripts.",
        prescription:
          "Create standardized intake contracts enforced prior to kickoff.",
      },
      {
        id: "agents",
        label: "AI & Agents Layer",
        short: "AI Agents",
        x: 230,
        y: 186,
        latencyHrs: 18,
        coordTaxPct: 9,
        status: "strained",
        signal: "Isolated prompting only; zero workflow-integrated governance.",
        prescription:
          "Deploy bounded triage & synthesis agents on standardized intake first.",
      },
    ],
    edges: [
      { from: "product", to: "ceo", congested: true },
      { from: "gtm", to: "ceo", congested: true },
      { from: "ops", to: "ceo", congested: true },
      { from: "delivery", to: "ceo", congested: true },
      { from: "gtm", to: "delivery", congested: true },
      { from: "product", to: "ops" },
      { from: "agents", to: "ops" },
    ],
  },
  "siloed-scale": {
    id: "siloed-scale",
    badge: "Archetype 02 · Mid-Scale Friction",
    title: "Siloed Matrix Drag",
    headcount: "110 employees · Series B",
    overallScore: 61,
    maturity: "Established",
    decisionLatency: "46 hrs avg",
    coordTax: "28% maker time",
    aiLeverage: "34% standardized",
    summary:
      "Functional middle layers reduced CEO overload, yet horizontal handoffs between Product, GTM, and Delivery leak margin through status meetings and rework.",
    dimensions: [
      { label: "Structure", score: 58 },
      { label: "Decisions", score: 55 },
      { label: "Collaboration", score: 49 },
      { label: "Ops Flow", score: 62 },
      { label: "Adaptability", score: 71 },
      { label: "AI Readiness", score: 69 },
    ],
    nodes: [
      {
        id: "ceo",
        label: "Executive Leadership",
        short: "Exec Team",
        x: 230,
        y: 66,
        latencyHrs: 32,
        coordTaxPct: 18,
        status: "optimal",
        signal: "Strategic cadence is clear, but cross-VP alignment stalls.",
        prescription:
          "Shift from functional KPIs to shared end-to-end value-stream OKRs.",
      },
      {
        id: "product",
        label: "Product & R&D",
        short: "Product & R&D",
        x: 92,
        y: 162,
        latencyHrs: 44,
        coordTaxPct: 32,
        status: "strained",
        signal: "Release readiness blocked by fragmented GTM enablement loops.",
        prescription:
          "Embed cross-functional launch pods with unified telemetry dashboards.",
      },
      {
        id: "gtm",
        label: "Revenue & GTM",
        short: "Revenue & GTM",
        x: 368,
        y: 162,
        latencyHrs: 51,
        coordTaxPct: 34,
        status: "critical",
        signal: "Duplicate pipeline qualification across SDR, AE, and RevOps.",
        prescription:
          "Consolidate intake scoring into a bounded AI research & routing pipeline.",
      },
      {
        id: "ops",
        label: "Ops & Finance",
        short: "Ops & Finance",
        x: 112,
        y: 262,
        latencyHrs: 36,
        coordTaxPct: 24,
        status: "optimal",
        signal: "Core ERP clean; cross-department forecasting relies on spreadsheets.",
        prescription:
          "Expose canonical diagnostic metrics directly to pod leads weekly.",
      },
      {
        id: "delivery",
        label: "Customer Delivery",
        short: "Delivery",
        x: 348,
        y: 262,
        latencyHrs: 49,
        coordTaxPct: 35,
        status: "critical",
        signal: "High ticket escalation back to R&D due to missing triage SOPs.",
        prescription:
          "Install L1/L2 agentic diagnostics with human QA escalation thresholds.",
      },
      {
        id: "agents",
        label: "AI & Agents Layer",
        short: "AI Agents",
        x: 230,
        y: 186,
        latencyHrs: 12,
        coordTaxPct: 11,
        status: "optimal",
        signal: "Pilots live in R&D and GTM, lacking shared governance guardrails.",
        prescription:
          "Unify agent audit logs, cost caps, and human review gates across pods.",
      },
    ],
    edges: [
      { from: "ceo", to: "product" },
      { from: "ceo", to: "gtm" },
      { from: "product", to: "gtm", congested: true },
      { from: "gtm", to: "delivery", congested: true },
      { from: "delivery", to: "product", congested: true },
      { from: "agents", to: "gtm" },
      { from: "agents", to: "product" },
    ],
  },
  "human-agent-mesh": {
    id: "human-agent-mesh",
    badge: "Archetype 03 · Target Operating Model",
    title: "Modular Human-Agent Mesh",
    headcount: "95 employees + 14 bounded agents",
    overallScore: 86,
    maturity: "Advanced",
    decisionLatency: "9 hrs avg",
    coordTax: "11% maker time",
    aiLeverage: "79% standardized",
    summary:
      "Flat value-stream pods own explicit reversible decision rights while bounded agents absorb triage, reporting, and cross-system synthesis under QA gates.",
    dimensions: [
      { label: "Structure", score: 85 },
      { label: "Decisions", score: 89 },
      { label: "Collaboration", score: 84 },
      { label: "Ops Flow", score: 88 },
      { label: "Adaptability", score: 86 },
      { label: "AI Readiness", score: 84 },
    ],
    nodes: [
      {
        id: "ceo",
        label: "Strategic Core",
        short: "Exec Core",
        x: 230,
        y: 66,
        latencyHrs: 11,
        coordTaxPct: 9,
        status: "optimal",
        signal: "Focuses exclusively on one-way-door capital & M&A decisions.",
        prescription:
          "Maintain quarterly operating-model X-Rays to prevent layer creep.",
      },
      {
        id: "product",
        label: "Product & R&D Pods",
        short: "Product Pods",
        x: 92,
        y: 162,
        latencyHrs: 8,
        coordTaxPct: 12,
        status: "optimal",
        signal: "Autonomous squads ship behind deterministic CI & telemetry.",
        prescription:
          "Monitor reviewer queue load as agent PR throughput scales.",
      },
      {
        id: "gtm",
        label: "Adaptive Revenue",
        short: "Revenue Pods",
        x: 368,
        y: 162,
        latencyHrs: 10,
        coordTaxPct: 11,
        status: "optimal",
        signal: "Pre-scoped deal tiers resolve 92% of quotes without escalation.",
        prescription:
          "Keep human sign-off mandatory for custom SLA liabilities.",
      },
      {
        id: "ops",
        label: "Automated Finance/Ops",
        short: "Ops Core",
        x: 112,
        y: 262,
        latencyHrs: 7,
        coordTaxPct: 10,
        status: "optimal",
        signal: "Continuous ledger & unit-economics reporting with anomaly alerts.",
        prescription:
          "Audit token-cost and margin drift monthly via autonomous ops cycle.",
      },
      {
        id: "delivery",
        label: "Customer Outcomes",
        short: "Outcomes",
        x: 348,
        y: 262,
        latencyHrs: 9,
        coordTaxPct: 11,
        status: "optimal",
        signal: "Standardized onboarding + real-time account health signals.",
        prescription:
          "Preserve human-in-the-loop escalation for strategic renewals.",
      },
      {
        id: "agents",
        label: "Governed Agent Bus",
        short: "Agent Mesh",
        x: 230,
        y: 186,
        latencyHrs: 2,
        coordTaxPct: 4,
        status: "optimal",
        signal: "Bounded specialist agents pass evidence-verified telemetry cleanly.",
        prescription:
          "Enforce SHA-256 canonical schemas and zero ungrounded outputs.",
      },
    ],
    edges: [
      { from: "ceo", to: "agents" },
      { from: "agents", to: "product" },
      { from: "agents", to: "gtm" },
      { from: "agents", to: "ops" },
      { from: "agents", to: "delivery" },
      { from: "product", to: "delivery" },
      { from: "gtm", to: "ops" },
    ],
  },
};

function nodeTone(status: OrgNode["status"], selected: boolean) {
  if (status === "critical") {
    return {
      fill: selected ? "#991b1b" : "#450a0a",
      stroke: "#f87171",
      badge: "text-red-300 bg-red-950/70 border-red-400/40",
      label: "Bottleneck",
    };
  }
  if (status === "strained") {
    return {
      fill: selected ? "#92400e" : "#451a03",
      stroke: "#fbbf24",
      badge: "text-amber-200 bg-amber-950/70 border-amber-400/40",
      label: "Friction",
    };
  }
  return {
    fill: selected ? "#0369a1" : "#0c2d48",
    stroke: "#38bdf8",
    badge: "text-sky-200 bg-sky-950/70 border-sky-400/40",
    label: "Aligned",
  };
}

export function OrgInteractiveMap() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("founder-hub");
  const [selectedNodeId, setSelectedNodeId] = useState<string>("ceo");

  const scenario = SCENARIOS[scenarioId];
  const selectedNode =
    scenario.nodes.find((n) => n.id === selectedNodeId) ?? scenario.nodes[0];

  const radarCx = 120;
  const radarCy = 104;
  const radarR = 72;
  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / scenario.dimensions.length - Math.PI / 2;
    return {
      x: radarCx + Math.cos(angle) * radarR * ratio,
      y: radarCy + Math.sin(angle) * radarR * ratio,
    };
  };
  const radarPolygon = scenario.dimensions
    .map((d, i) => {
      const p = pointAt(i, d.score / 100);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  const nodeToneStyle = nodeTone(selectedNode.status, true);

  return (
    <section
      aria-label="Interactive Organizational Telemetry & Topology Map"
      className="exec-glass-panel rounded-xl p-5 sm:p-6 text-white space-y-5"
    >
      {/* Top Bar + Archetype Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-sky-400 animate-pulse" />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-300">
              Live Organizational Cartography · Interactive Preview
            </p>
            <p className="text-xs text-slate-300">
              Click any node or switch operating-model archetype to inspect friction
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Operating model archetype"
          className="flex flex-wrap gap-1.5"
        >
          {(Object.keys(SCENARIOS) as ScenarioId[]).map((id) => {
            const item = SCENARIOS[id];
            const active = id === scenarioId;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setScenarioId(id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sky-500 text-slate-950 font-semibold shadow-sm"
                    : "bg-white/8 text-slate-200 hover:bg-white/15 border border-white/10"
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white/[0.05] border border-white/10 rounded-lg p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
            ORGX Index
          </p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-0.5">
            {scenario.overallScore}
            <span className="text-xs text-slate-400">/100</span>
          </p>
          <p className="text-[11px] text-sky-300 font-mono">{scenario.maturity}</p>
        </div>
        <div className="bg-white/[0.05] border border-white/10 rounded-lg p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
            Decision Latency
          </p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-0.5">
            {scenario.decisionLatency}
          </p>
          <p className="text-[11px] text-slate-300">Approval cycle time</p>
        </div>
        <div className="bg-white/[0.05] border border-white/10 rounded-lg p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
            Coordination Tax
          </p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-0.5">
            {scenario.coordTax}
          </p>
          <p className="text-[11px] text-slate-300">Synchronous overhead</p>
        </div>
        <div className="bg-white/[0.05] border border-white/10 rounded-lg p-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
            Agent Leverage
          </p>
          <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-0.5">
            {scenario.aiLeverage}
          </p>
          <p className="text-[11px] text-slate-300">{scenario.headcount}</p>
        </div>
      </div>

      {/* Main Grid: Interactive SVG Topology + Synchronized Radar & Node Inspector */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* Left: Interactive Organizational Network Map */}
        <div className="lg:col-span-7 bg-[#051020]/85 border border-sky-300/15 rounded-lg p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              Operating Topology & Decision Flow
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {scenario.badge}
            </span>
          </div>

          <svg
            viewBox="0 0 460 320"
            className="w-full h-auto"
            role="img"
            aria-label={`Interactive topology map for ${scenario.title}`}
          >
            <defs>
              <pattern
                id="orgx-grid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.08)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="460" height="320" fill="url(#orgx-grid)" rx="6" />

            {/* Edges with animated directional pulse */}
            {scenario.edges.map((edge, idx) => {
              const fromNode = scenario.nodes.find((n) => n.id === edge.from);
              const toNode = scenario.nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const touchesSelected =
                edge.from === selectedNode.id || edge.to === selectedNode.id;
              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={
                      edge.congested
                        ? "rgba(248, 113, 113, 0.35)"
                        : "rgba(56, 189, 248, 0.25)"
                    }
                    strokeWidth={touchesSelected ? 3 : 2}
                  />
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={edge.congested ? "#fb7185" : "#38bdf8"}
                    strokeWidth={touchesSelected ? 2.5 : 1.75}
                    className={
                      edge.congested ? "orgx-flow-alert" : "orgx-flow-line"
                    }
                  />
                </g>
              );
            })}

            {/* Clickable Nodes */}
            {scenario.nodes.map((node) => {
              const isSelected = node.id === selectedNode.id;
              const tone = nodeTone(node.status, isSelected);
              return (
                <g
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNodeId(node.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label}: ${node.latencyHrs}h latency, ${node.coordTaxPct}% coordination tax`}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={31}
                      fill="none"
                      stroke="#7dd3fc"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={25}
                    fill={tone.fill}
                    stroke={tone.stroke}
                    strokeWidth={isSelected ? 2.5 : 1.75}
                    className="transition-all duration-300"
                  />
                  <text
                    x={node.x}
                    y={node.y - 2}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="9.5"
                    fontWeight="600"
                    className="font-mono pointer-events-none"
                  >
                    {node.latencyHrs}h
                  </text>
                  <text
                    x={node.x}
                    y={node.y + 10}
                    textAnchor="middle"
                    fill="#cbd5e1"
                    fontSize="7.5"
                    className="font-mono pointer-events-none"
                  >
                    {node.coordTaxPct}% tax
                  </text>
                  <rect
                    x={node.x - 46}
                    y={node.y + 29}
                    width="92"
                    height="17"
                    rx="3"
                    fill="rgba(7, 20, 38, 0.9)"
                    stroke="rgba(148, 163, 184, 0.2)"
                  />
                  <text
                    x={node.x}
                    y={node.y + 40}
                    textAnchor="middle"
                    fill="#e2e8f0"
                    fontSize="9"
                    fontWeight="600"
                    className="pointer-events-none"
                  >
                    {node.short}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/10">
            {scenario.summary}
          </p>
        </div>

        {/* Right: Synchronized 6-Dimension Radar + Selected Node Diagnostic */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Selected Node Diagnostic Card */}
          <div className="bg-[#051020]/85 border border-sky-300/15 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" aria-hidden="true" />
                {selectedNode.label}
              </h3>
              <span
                className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${nodeToneStyle.badge}`}
              >
                {nodeToneStyle.label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-white/[0.04] rounded px-2.5 py-1.5">
                <span className="text-slate-400 block text-[10px]">LATENCY</span>
                <span className="text-white font-semibold tabular-nums">
                  {selectedNode.latencyHrs} hours
                </span>
              </div>
              <div className="bg-white/[0.04] rounded px-2.5 py-1.5">
                <span className="text-slate-400 block text-[10px]">COORD TAX</span>
                <span className="text-white font-semibold tabular-nums">
                  {selectedNode.coordTaxPct}% capacity
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed flex items-start gap-2">
              <ShieldAlert
                className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{selectedNode.signal}</span>
            </p>
            <p className="text-xs text-sky-200 bg-sky-950/50 border border-sky-400/20 rounded p-2.5 leading-relaxed flex items-start gap-2">
              <Cpu
                className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong className="text-white">ORGX Prescription:</strong>{" "}
                {selectedNode.prescription}
              </span>
            </p>
          </div>

          {/* Dynamic 6-Axis Radar + Score Bars */}
          <div className="bg-[#051020]/85 border border-sky-300/15 rounded-lg p-4 flex-1 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5 max-w-[200px] sm:max-w-none mx-auto w-full">
                <svg
                  viewBox="0 0 240 210"
                  className="w-full h-auto"
                  aria-hidden="true"
                >
                  {[0.33, 0.66, 1].map((r) => (
                    <polygon
                      key={r}
                      points={scenario.dimensions
                        .map((_, i) => {
                          const p = pointAt(i, r);
                          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                        })
                        .join(" ")}
                      fill="none"
                      stroke="rgba(148,163,184,0.22)"
                      strokeWidth="1"
                    />
                  ))}
                  {scenario.dimensions.map((_, i) => {
                    const p = pointAt(i, 1);
                    return (
                      <line
                        key={i}
                        x1={radarCx}
                        y1={radarCy}
                        x2={p.x}
                        y2={p.y}
                        stroke="rgba(148,163,184,0.18)"
                        strokeWidth="1"
                      />
                    );
                  })}
                  <polygon
                    points={radarPolygon}
                    fill="rgba(56, 189, 248, 0.25)"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    className="transition-all duration-500 ease-out"
                  />
                  {scenario.dimensions.map((d, i) => {
                    const pos = pointAt(i, 1.24);
                    return (
                      <text
                        key={d.label}
                        x={pos.x}
                        y={pos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#cbd5e1"
                        fontSize="8.5"
                        className="font-mono"
                      >
                        {d.label}
                      </text>
                    );
                  })}
                </svg>
              </div>
              <div className="sm:col-span-7 space-y-2">
                {scenario.dimensions.map((d) => (
                  <div key={d.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">{d.label}</span>
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {d.score}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{
                          width: `${d.score}%`,
                          backgroundColor:
                            d.score < 45
                              ? "#f87171"
                              : d.score < 65
                              ? "#fbbf24"
                              : "#38bdf8",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 font-mono text-[11px]">
                Synthetic model · Generate yours in ~18 min
              </span>
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 whitespace-nowrap"
              >
                Diagnose Your Org
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
