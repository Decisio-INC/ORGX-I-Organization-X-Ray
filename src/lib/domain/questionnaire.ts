import { DimensionKey, HeadcountBand, QuestionDefinition } from "./types";

export const QUESTION_CATALOG: QuestionDefinition[] = [
  // =========================================================================
  // 1. ORGANIZATIONAL STRUCTURE
  // =========================================================================
  {
    id: "str_role_clarity",
    dimensionKey: "structure",
    prompt: "How clear are role boundaries, ownership, and accountability across teams?",
    helperText:
      "Assess whether people consistently know who owns outcomes versus where overlap or ambiguity causes drift.",
    weight: 1.2,
    scaleLabels: {
      1: "Roles overlap heavily; ownership is unclear",
      2: "Frequent gray zones on key deliverables",
      3: "Core roles clear; cross-team edges blurry",
      4: "Clear ownership for most initiatives",
      5: "Explicit, dynamic ownership with zero ambiguity",
    },
    contradictionGroup: "structure_clarity_vs_founder",
    evidencePrompt: "Optional: Where do role overlaps or unclear ownership show up most?",
  },
  {
    id: "str_layers_span",
    dimensionKey: "structure",
    prompt: "Does your current management hierarchy enable fast execution without unnecessary layers?",
    helperText:
      "Healthy growing companies keep layers lean and avoid adding middle management merely to coordinate.",
    weight: 1.0,
    scaleLabels: {
      1: "Too many layers; slow top-down handoffs",
      2: "Growing hierarchy slowing front-line speed",
      3: "Balanced in some functions, heavy in others",
      4: "Lean structure; minimal management drag",
      5: "Flat, modular structure aligned to value streams",
    },
    evidencePrompt: "Optional: How many layers separate the CEO from front-line builders?",
  },
  {
    id: "str_silos",
    dimensionKey: "structure",
    prompt: "How well does work flow across functional boundaries without departmental silos?",
    helperText:
      "Consider handoffs between Product, Engineering, GTM, Operations, and Customer Success.",
    weight: 1.1,
    applicableHeadcounts: ["10-25", "26-75", "76-200", "201+"],
    scaleLabels: {
      1: "Rigid silos; functions optimize locally",
      2: "Frequent friction between departments",
      3: "Works when leaders intervene manually",
      4: "Cross-functional alignment is routine",
      5: "Fluid cross-functional squads own outcomes",
    },
    evidencePrompt: "Optional: Which two functions experience the most friction?",
  },
  {
    id: "str_founder_dependency",
    dimensionKey: "structure",
    prompt: "How frequently do routine operational issues require founder or executive intervention?",
    helperText:
      "Reverse-scored friction indicator: high intervention frequency signals structural hub-and-spoke dependency.",
    weight: 1.3,
    reverseScored: true,
    scaleLabels: {
      1: "Rarely; teams operate autonomously",
      2: "Occasionally for exceptional edge cases",
      3: "Weekly intervention on cross-team issues",
      4: "Daily operational involvement required",
      5: "Almost everything routes through founders",
    },
    contradictionGroup: "structure_clarity_vs_founder",
    evidencePrompt: "Optional: Which operational areas still depend directly on the founder?",
  },
  {
    id: "str_structural_flexibility",
    dimensionKey: "structure",
    prompt: "Can your organization reallocate people and priorities quickly when strategy shifts?",
    helperText:
      "Measures organic adaptability vs rigid annual org-chart lock-in.",
    weight: 1.0,
    scaleLabels: {
      1: "Rigid org chart; changes take quarters",
      2: "Realignment causes major disruption",
      3: "Moderate flexibility with leader push",
      4: "Teams reconfigure smoothly around priorities",
      5: "Modular operating model built for rapid pivots",
    },
    evidencePrompt: "Optional: Describe a recent priority shift and how structure responded.",
  },

  // =========================================================================
  // 2. DECISION-MAKING
  // =========================================================================
  {
    id: "dec_rights_clarity",
    dimensionKey: "decision_making",
    prompt: "Are decision rights (who decides, who advises, who executes) explicitly defined for key choices?",
    helperText:
      "Think about pricing changes, hiring, product scope, architecture, and customer escalations.",
    weight: 1.2,
    scaleLabels: {
      1: "Undefined; everyone debates or waits",
      2: "Implicit and inconsistent across teams",
      3: "Clear for routine work, murky for strategic bets",
      4: "Well-understood decision authority",
      5: "Explicitly distributed decision architecture",
    },
    contradictionGroup: "decision_rights_vs_bottleneck",
    evidencePrompt: "Optional: Which recurring decisions cause the most confusion?",
  },
  {
    id: "dec_founder_bottleneck",
    dimensionKey: "decision_making",
    prompt: "How often do strategic or operational decisions stall waiting for founder/CEO sign-off?",
    helperText:
      "Reverse-scored friction indicator: measures centralized approval bottlenecking.",
    weight: 1.3,
    reverseScored: true,
    scaleLabels: {
      1: "Almost never; clear thresholds delegate authority",
      2: "Only for high-stakes irreversible bets",
      3: "Several medium decisions wait weekly",
      4: "Most meaningful decisions queue behind founder",
      5: "Severe bottleneck; teams pause until CEO approves",
    },
    contradictionGroup: "decision_rights_vs_bottleneck",
    evidencePrompt: "Optional: Estimate how long approvals typically wait in the queue.",
  },
  {
    id: "dec_velocity",
    dimensionKey: "decision_making",
    prompt: "How fast are reversible ('two-way door') decisions made and executed?",
    helperText:
      "High-performing adaptive companies distinguish reversible experiments from irreversible commitments.",
    weight: 1.1,
    scaleLabels: {
      1: "Weeks of consensus-seeking for small choices",
      2: "Slow; multiple committees or meetings needed",
      3: "Moderate speed depending on team lead",
      4: "Fast execution on reversible decisions",
      5: "Near-instant decentralized execution with guardrails",
    },
    evidencePrompt: "Optional: Give an example of a small decision that took too long.",
  },
  {
    id: "dec_information_quality",
    dimensionKey: "decision_making",
    prompt: "Do decision-makers have timely, trustworthy data and context before deciding?",
    helperText:
      "Measures decision intelligence: whether context is accessible or locked in silos/heads.",
    weight: 1.0,
    scaleLabels: {
      1: "Decisions rely mostly on guesswork or anecdote",
      2: "Data exists but is fragmented and slow to pull",
      3: "Core metrics visible; qualitative context missing",
      4: "Reliable dashboards and clear context briefs",
      5: "Real-time decision intelligence available to owners",
    },
    evidencePrompt: "Optional: What information is hardest to access when making decisions?",
  },
  {
    id: "dec_uncertainty",
    dimensionKey: "decision_making",
    prompt: "How effectively does leadership decide and commit under high market or technical uncertainty?",
    helperText:
      "Evaluates strategic judgment, explicit assumptions, and willingness to iterate without paralysis.",
    weight: 1.0,
    scaleLabels: {
      1: "Analysis paralysis or reactive thrashing",
      2: "Decisions deferred until certainty arrives",
      3: "Mixed; comfortable in core domain only",
      4: "Structured bets with explicit hypotheses",
      5: "Disciplined hypothesis-driven execution under uncertainty",
    },
    evidencePrompt: "Optional: How do you frame assumptions on major bets?",
  },

  // =========================================================================
  // 3. COLLABORATION & COORDINATION
  // =========================================================================
  {
    id: "col_meeting_load",
    dimensionKey: "collaboration",
    prompt: "How healthy is your balance between synchronous meetings and uninterrupted deep work?",
    helperText:
      "Excessive status meetings are a classic symptom of unclear ownership and broken async information flow.",
    weight: 1.2,
    scaleLabels: {
      1: "Calendar gridlock; constant alignment meetings",
      2: "Heavy meeting load crowds out execution",
      3: "Manageable for makers, heavy for leads",
      4: "Intentional meeting cadence; strong async norms",
      5: "High-leverage async culture; meetings are rare and sharp",
    },
    contradictionGroup: "collab_async_vs_meetings",
    evidencePrompt: "Optional: Roughly how many hours/week do leads spend in alignment meetings?",
  },
  {
    id: "col_info_flow",
    dimensionKey: "collaboration",
    prompt: "Does critical context travel reliably to the teams that need it without manual chasing?",
    helperText:
      "Checks whether decisions, customer insights, and roadmap changes propagate cleanly.",
    weight: 1.1,
    scaleLabels: {
      1: "Teams are routinely surprised by changes",
      2: "Context travels via informal Slack DMs/hallways",
      3: "Documented inconsistently across tools",
      4: "Structured async updates reach right stakeholders",
      5: "Transparent, searchable organizational memory",
    },
    contradictionGroup: "collab_async_vs_meetings",
    evidencePrompt: "Optional: Where does context most often get lost?",
  },
  {
    id: "col_coordination_cost",
    dimensionKey: "collaboration",
    prompt: "How much coordination overhead is required to ship a cross-team initiative?",
    helperText:
      "Reverse-scored friction indicator: high coordination tax signals tight coupling and structural friction.",
    weight: 1.2,
    reverseScored: true,
    applicableHeadcounts: ["10-25", "26-75", "76-200", "201+"],
    scaleLabels: {
      1: "Minimal; decoupled teams coordinate effortlessly",
      2: "Low friction; occasional sync suffices",
      3: "Noticeable overhead on multi-team launches",
      4: "Heavy project management needed to align teams",
      5: "Extreme coordination tax; dependencies block delivery",
    },
    evidencePrompt: "Optional: Describe a recent launch delayed by team dependencies.",
  },
  {
    id: "col_knowledge_sharing",
    dimensionKey: "collaboration",
    prompt: "Are learnings, playbooks, and institutional knowledge captured rather than trapped in individuals?",
    helperText:
      "Crucial for scaling and for enabling AI agents to operate on organizational context.",
    weight: 1.0,
    scaleLabels: {
      1: "Tribal knowledge; key departures cause amnesia",
      2: "Outdated docs scattered across tools",
      3: "Core SOPs documented, edge cases aren't",
      4: "Living documentation actively maintained",
      5: "Structured, up-to-date knowledge base used daily",
    },
    evidencePrompt: "Optional: Where is your company's knowledge currently stored?",
  },
  {
    id: "col_conflict_resolution",
    dimensionKey: "collaboration",
    prompt: "When priorities or teams conflict, how constructively and quickly are trade-offs resolved?",
    helperText:
      "Measures psychological safety, escalation hygiene, and alignment on company-level outcomes.",
    weight: 1.0,
    scaleLabels: {
      1: "Conflicts fester or escalate politically",
      2: "Avoided until crisis forces executive step-in",
      3: "Resolved informally depending on personalities",
      4: "Constructive debate with clear tie-breakers",
      5: "Explicit trade-off frameworks resolve tension fast",
    },
    evidencePrompt: "Optional: How are cross-functional priority conflicts settled today?",
  },

  // =========================================================================
  // 4. OPERATIONAL FLOW
  // =========================================================================
  {
    id: "ops_handoffs_waits",
    dimensionKey: "operational_flow",
    prompt: "How smooth are end-to-end operational workflows from request to delivery?",
    helperText:
      "Evaluates waiting times, queue buildup, and handoff delays across core business processes.",
    weight: 1.2,
    scaleLabels: {
      1: "Frequent stalls, dropped balls, long queues",
      2: "Manual follow-ups needed to keep work moving",
      3: "Predictable on standard cases, brittle on exceptions",
      4: "Smooth flow with visible bottleneck tracking",
      5: "Streamlined, low-latency end-to-end workflows",
    },
    evidencePrompt: "Optional: Which workflow has the longest waiting time?",
  },
  {
    id: "ops_rework",
    dimensionKey: "operational_flow",
    prompt: "How frequently do teams redo work due to unclear specs, late feedback, or handoff errors?",
    helperText:
      "Reverse-scored friction indicator: high rework drains capacity and signals upstream ambiguity.",
    weight: 1.2,
    reverseScored: true,
    scaleLabels: {
      1: "Rare; upstream clarity keeps rework minimal",
      2: "Occasional minor revisions",
      3: "Moderate rework on complex projects",
      4: "Frequent rework wastes significant capacity",
      5: "Chronic firefighting and repeated redo cycles",
    },
    evidencePrompt: "Optional: What causes the most rework in your team?",
  },
  {
    id: "ops_manual_toil",
    dimensionKey: "operational_flow",
    prompt: "How much team capacity is consumed by repetitive manual data entry, reporting, or copy-paste work?",
    helperText:
      "Reverse-scored friction indicator: directly identifies prime targets for workflow automation and agents.",
    weight: 1.2,
    reverseScored: true,
    scaleLabels: {
      1: "Very little; repetitive work is automated",
      2: "Low manual overhead in isolated tools",
      3: "Several hours/week per team on manual ops",
      4: "Heavy manual glue work across spreadsheets/tools",
      5: "Operations depend heavily on manual heroic effort",
    },
    contradictionGroup: "ops_manual_vs_ai",
    evidencePrompt: "Optional: Name 1–2 repetitive workflows eating the most hours.",
  },
  {
    id: "ops_process_ownership",
    dimensionKey: "operational_flow",
    prompt: "Do critical business processes have clear end-to-end owners and measurable health metrics?",
    helperText:
      "Checks whether core flows (onboarding, fulfillment, incident response, billing) are actively managed.",
    weight: 1.0,
    scaleLabels: {
      1: "No clear owners; processes run ad hoc",
      2: "Fragmented ownership across steps",
      3: "Owners exist for top 1–2 core flows",
      4: "Clear owners and SLAs for key processes",
      5: "Instrumented processes with continuous tuning",
    },
    evidencePrompt: "Optional: Which core process currently lacks a clear owner?",
  },
  {
    id: "ops_visibility",
    dimensionKey: "operational_flow",
    prompt: "Can leadership see operational bottlenecks and capacity constraints before they impact customers?",
    helperText:
      "Distinguishes proactive operational visibility from lagging post-mortem surprises.",
    weight: 1.0,
    scaleLabels: {
      1: "Blind spots; issues surface via customer complaints",
      2: "Lagging monthly reviews only",
      3: "Partial visibility in engineering or sales only",
      4: "Weekly operational telemetry highlights risk",
      5: "Real-time flow metrics expose bottlenecks early",
    },
    evidencePrompt: "Optional: How do you detect operational bottlenecks today?",
  },

  // =========================================================================
  // 5. ORGANIZATIONAL ADAPTABILITY
  // =========================================================================
  {
    id: "adp_change_response",
    dimensionKey: "adaptability",
    prompt: "How effectively does your organization absorb external shocks or sudden market changes?",
    helperText:
      "Evaluates resilience and strategic agility without organizational burnout.",
    weight: 1.1,
    scaleLabels: {
      1: "Shocks trigger chaos or prolonged freeze",
      2: "Slow, stressful adaptation",
      3: "Adapts when leadership drives urgency",
      4: "Responsive adjustment with clear communication",
      5: "Anti-fragile; turns uncertainty into advantage",
    },
    evidencePrompt: "Optional: How did the organization handle its last major surprise?",
  },
  {
    id: "adp_learning_velocity",
    dimensionKey: "adaptability",
    prompt: "How systematically do teams run post-mortems, retrospectives, and convert lessons into changed habits?",
    helperText:
      "Distinguishes performative retros from true double-loop organizational learning.",
    weight: 1.1,
    scaleLabels: {
      1: "Same mistakes repeat; no structured reflection",
      2: "Occasional retros without follow-through",
      3: "Engineering does retros; business teams rarely",
      4: "Consistent learning loops drive process updates",
      5: "Blameless learning culture upgrades systems weekly",
    },
    evidencePrompt: "Optional: What was the last internal habit changed after a retro?",
  },
  {
    id: "adp_experimentation",
    dimensionKey: "adaptability",
    prompt: "Are teams empowered to run small, bounded experiments without heavy upfront approval?",
    helperText:
      "Adaptive systems test assumptions cheaply at the edge rather than betting everything centrally.",
    weight: 1.1,
    scaleLabels: {
      1: "New ideas require executive sign-off and big plans",
      2: "Risk-averse; failure is quietly penalized",
      3: "Product runs tests; ops/GTM rarely experiment",
      4: "Structured experimentation with clear guardrails",
      5: "Continuous edge experimentation is core culture",
    },
    evidencePrompt: "Optional: What guardrails exist for team-level experiments?",
  },
  {
    id: "adp_feedback_loops",
    dimensionKey: "adaptability",
    prompt: "How fast does customer and front-line feedback influence product and operating-model decisions?",
    helperText:
      "Measures sensory bandwidth between market reality and internal decision-makers.",
    weight: 1.0,
    scaleLabels: {
      1: "Front-line signals rarely reach leadership",
      2: "Filtered slowly through quarterly summaries",
      3: "Ad hoc sharing in Slack or town halls",
      4: "Structured feedback loops shape monthly plans",
      5: "Continuous customer-signal loops drive priorities",
    },
    evidencePrompt: "Optional: How do front-line insights enter roadmap planning?",
  },
  {
    id: "adp_strategic_alignment",
    dimensionKey: "adaptability",
    prompt: "Do all teams understand current strategic priorities well enough to make autonomous trade-offs?",
    helperText:
      "True decentralization requires shared strategic intent (Commander's Intent), not micromanagement.",
    weight: 1.2,
    scaleLabels: {
      1: "Priorities feel vague or shift without clarity",
      2: "Teams interpret strategy differently",
      3: "Clear at leadership level, diluted downstream",
      4: "Shared clarity enables aligned local trade-offs",
      5: "Sharp strategic intent guides every team daily",
    },
    evidencePrompt: "Optional: Could every team lead state your top 3 priorities?",
  },

  // =========================================================================
  // 6. AI & AUTOMATION READINESS
  // =========================================================================
  {
    id: "ai_data_readiness",
    dimensionKey: "ai_readiness",
    prompt: "Is your operational data structured, accessible via APIs, and clean enough for automation and AI agents?",
    helperText:
      "Agents fail on fragmented PDFs/spreadsheets without canonical identifiers or reliable APIs.",
    weight: 1.2,
    scaleLabels: {
      1: "Data locked in silos, spreadsheets, and email",
      2: "Core systems exist but lack integration",
      3: "Clean SaaS tools; partial API/warehouse links",
      4: "Centralized data layer and documented APIs",
      5: "AI-ready canonical data & tool ecosystem",
    },
    evidencePrompt: "Optional: List your main core systems (CRM, ERP, ticketing, repo).",
  },
  {
    id: "ai_workflow_standardization",
    dimensionKey: "ai_readiness",
    prompt: "Are repetitive workflows standardized with clear inputs, rules, and exceptions?",
    helperText:
      "Automating chaotic processes scales chaos; clear rules unlock high-ROI agent workflows.",
    weight: 1.1,
    scaleLabels: {
      1: "Every case is handled differently by memory",
      2: "Loosely described steps; high exception rate",
      3: "Happy path documented; exceptions ad hoc",
      4: "Standardized workflows ready for automation",
      5: "Modular, rule-explicit workflows with telemetry",
    },
    contradictionGroup: "ops_manual_vs_ai",
    evidencePrompt: "Optional: Which workflow is most standardized today?",
  },
  {
    id: "ai_current_adoption",
    dimensionKey: "ai_readiness",
    prompt: "Beyond ad-hoc personal chat prompts, how embedded are AI and automation in core workflows?",
    helperText:
      "Distinguishes individual ChatGPT usage from systematic organizational AI workflows.",
    weight: 1.1,
    scaleLabels: {
      1: "No systematic AI use; occasional individual prompts",
      2: "Individual copilots only; zero workflow integration",
      3: "1–2 isolated automations or internal bots",
      4: "Multiple production AI workflows with owners",
      5: "AI-native operating model with orchestrated agents",
    },
    evidencePrompt: "Optional: Where is AI already running in production?",
  },
  {
    id: "ai_governance_security",
    dimensionKey: "ai_readiness",
    prompt: "Do you have clear AI security, privacy, data-access, and human-approval guardrails?",
    helperText:
      "Evaluates shadow-AI risk, PII exposure, prompt-injection awareness, and approval boundaries.",
    weight: 1.2,
    scaleLabels: {
      1: "No policy; employees paste sensitive data freely",
      2: "Informal warnings without technical controls",
      3: "Basic vendor rules; no agent permission model",
      4: "Clear AI policy, approved tools, and review gates",
      5: "Auditable governance, RBAC, and human-in-the-loop gates",
    },
    evidencePrompt: "Optional: What AI governance concerns matter most to your board/customers?",
  },
  {
    id: "ai_human_agent_design",
    dimensionKey: "ai_readiness",
    prompt: "How prepared is leadership to redesign roles around human-agent collaboration rather than mere headcount scaling?",
    helperText:
      "Measures readiness to shift routine execution to agents while elevating human judgment and ownership.",
    weight: 1.0,
    scaleLabels: {
      1: "Defaulting strictly to traditional hiring plans",
      2: "Curious about AI, unsure how roles should change",
      3: "Exploring pilots in support or engineering",
      4: "Actively redesigning workflows for human-agent teams",
      5: "Operating model explicitly pairs humans with specialist agents",
    },
    evidencePrompt: "Optional: Which function do you see becoming human-agent first?",
  },
];

export function getApplicableQuestions(headcountBand: HeadcountBand): QuestionDefinition[] {
  return QUESTION_CATALOG.filter(
    (q) => !q.applicableHeadcounts || q.applicableHeadcounts.includes(headcountBand)
  );
}

export function getQuestionsByDimension(
  headcountBand: HeadcountBand
): Record<DimensionKey, QuestionDefinition[]> {
  const applicable = getApplicableQuestions(headcountBand);
  return {
    structure: applicable.filter((q) => q.dimensionKey === "structure"),
    decision_making: applicable.filter((q) => q.dimensionKey === "decision_making"),
    collaboration: applicable.filter((q) => q.dimensionKey === "collaboration"),
    operational_flow: applicable.filter((q) => q.dimensionKey === "operational_flow"),
    adaptability: applicable.filter((q) => q.dimensionKey === "adaptability"),
    ai_readiness: applicable.filter((q) => q.dimensionKey === "ai_readiness"),
  };
}
