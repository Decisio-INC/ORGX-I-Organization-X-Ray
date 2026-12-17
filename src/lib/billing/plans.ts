export const COMMERCIAL_TIERS = [
  "free",
  "deep_diagnostic",
  "intelligence",
  "transformation",
  "partner_starter",
  "partner_pro",
  "white_label",
] as const;

export const LEGACY_TIERS = ["explorer", "pro", "business"] as const;

export const PLAN_TIERS = [
  ...COMMERCIAL_TIERS,
  ...LEGACY_TIERS,
] as const;

export type CommercialPlanTier = (typeof COMMERCIAL_TIERS)[number];
export type PlanTier = (typeof PLAN_TIERS)[number];

export interface PlanEntitlements {
  tier: PlanTier;
  name: string;
  tagline: string;
  category: "acquisition" | "flagship" | "recurring" | "transformation" | "partners";
  priceUsd: number;
  annualPriceUsd?: number;
  billingMode: "free" | "one_time" | "subscription";
  cadenceLabel: string;
  maxOrganizations: number;
  maxAssessmentsPerOrg: number;
  canExportPdf: boolean;
  canExportPptx: boolean;
  canCompareAssessments: boolean;
  canAccessRadarBriefings: boolean;
  canAccessTransformationSuite: boolean;
  isWhiteLabel: boolean;
  description: string;
  features: string[];
  excluded?: string[];
}

export const PLAN_CATALOG: Record<PlanTier, PlanEntitlements> = {
  free: {
    tier: "free",
    name: "ORGX Free Health Check",
    tagline: "The 5-Minute Organization Check",
    category: "acquisition",
    priceUsd: 0,
    billingMode: "free",
    cadenceLabel: "Free · Lead Diagnostic",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 2,
    canExportPdf: false,
    canExportPptx: false,
    canCompareAssessments: false,
    canAccessRadarBriefings: false,
    canAccessTransformationSuite: false,
    isWhiteLabel: false,
    description:
      "Fast 12-question baseline across all 6 dimensions with preliminary score, top 3 friction signals, and 1 priority recommendation.",
    features: [
      "12-question 5-minute diagnostic check",
      "Preliminary score & maturity indicator",
      "Top 3 organizational friction signals",
      "1 priority recommendation & mini-dashboard",
    ],
    excluded: [
      "No deep 36-question root-cause analysis",
      "No full executive PDF or PowerPoint deck",
    ],
  },
  deep_diagnostic: {
    tier: "deep_diagnostic",
    name: "ORGX Deep Diagnostic",
    tagline: "Deep Organizational Intelligence",
    category: "flagship",
    priceUsd: 499,
    billingMode: "one_time",
    cadenceLabel: "one-time / org",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 3,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: false,
    canAccessRadarBriefings: false,
    canAccessTransformationSuite: false,
    isWhiteLabel: false,
    description:
      "Complete 36–42 indicator Organization X-Ray identifying decision bottlenecks, friction maps, AI opportunities, and 30/60/90-day roadmap.",
    features: [
      "Deep 6-dimension adaptive X-Ray & root causes",
      "Decision bottleneck & friction analysis",
      "Executive PDF (15–25p) & 15-slide PowerPoint",
      "Target Operating Model & 30/60/90-day roadmap",
    ],
    excluded: ["No recurring quarterly tracking refreshes"],
  },
  intelligence: {
    tier: "intelligence",
    name: "ORGX Intelligence",
    tagline: "Continuous Organizational Intelligence",
    category: "recurring",
    priceUsd: 299,
    annualPriceUsd: 2990,
    billingMode: "subscription",
    cadenceLabel: "/ month ($2,990/yr)",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 12,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: false,
    isWhiteLabel: false,
    description:
      "Ongoing organizational telemetry: 3 deep refreshes per year, score comparisons, recommendation tracking, and Future of Work Radar briefings.",
    features: [
      "Permanent organizational intelligence dashboard",
      "3 deep diagnostic refreshes & score diffs/year",
      "Recommendation execution & drift tracking",
      "Personalized Future of Work Radar briefings",
    ],
  },
  transformation: {
    tier: "transformation",
    name: "ORGX Transformation",
    tagline: "AI-Powered Operating Model Redesign",
    category: "transformation",
    priceUsd: 999,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 3,
    maxAssessmentsPerOrg: 36,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: false,
    description:
      "Full operating-model redesign suite: AI Organization Designer, Human-Agent Team Simulator, ROI Calculator, and Strategic Futures Simulator.",
    features: [
      "Everything in ORGX Intelligence included",
      "AI Organization Designer & role charters",
      "Human-Agent Team & Strategic Futures Simulators",
      "Automation ROI & risk-dependency modeling",
    ],
  },
  partner_starter: {
    tier: "partner_starter",
    name: "ORGX Partner Starter",
    tagline: "Advisory & Fractional COO Seat",
    category: "partners",
    priceUsd: 499,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 5,
    maxAssessmentsPerOrg: 25,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: false,
    description:
      "Multi-client platform for fractional COOs and independent organizational transformation advisors.",
    features: [
      "Manage up to 5 client organizations",
      "Full PDF & PowerPoint executive deliverables",
      "Multi-client dashboards & score history",
    ],
  },
  partner_pro: {
    tier: "partner_pro",
    name: "ORGX Partner Pro",
    tagline: "Boutique Consulting & Studio License",
    category: "partners",
    priceUsd: 999,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 20,
    maxAssessmentsPerOrg: 50,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: false,
    description:
      "Volume multi-client diagnostics, cross-portfolio comparisons, and full transformation tooling for consultancies & studios.",
    features: [
      "Manage up to 20 client organizations",
      "Cross-organization diagnostic comparison",
      "Full Transformation & Simulation suite",
    ],
  },
  white_label: {
    tier: "white_label",
    name: "ORGX White Label",
    tagline: "Enterprise Practice & Venture Studio",
    category: "partners",
    priceUsd: 2499,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 100,
    maxAssessmentsPerOrg: 200,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: true,
    description:
      "Complete white-label organizational intelligence infrastructure for global firms, accelerators, and venture studios.",
    features: [
      "Up to 100 client organizations",
      "White-label branded PDF & PPTX deliverables",
      "Full portfolio benchmarking & mission library",
    ],
  },
  // Legacy compatibility tiers mapped cleanly for existing records & unit tests
  explorer: {
    tier: "explorer",
    name: "Explorer (Legacy)",
    tagline: "Single Organization X-Ray",
    category: "flagship",
    priceUsd: 49,
    billingMode: "one_time",
    cadenceLabel: "one-time",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 3,
    canExportPdf: true,
    canExportPptx: false,
    canCompareAssessments: false,
    canAccessRadarBriefings: false,
    canAccessTransformationSuite: false,
    isWhiteLabel: false,
    description: "Legacy single-assessment tier.",
    features: ["Full 6-dimension adaptive assessment", "PDF executive report"],
  },
  pro: {
    tier: "pro",
    name: "Pro (Legacy)",
    tagline: "Continuous Intelligence",
    category: "recurring",
    priceUsd: 149,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 25,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: false,
    description: "Legacy recurring intelligence tier.",
    features: ["PDF & PowerPoint exports", "Future of Work Radar briefings"],
  },
  business: {
    tier: "business",
    name: "Business (Legacy)",
    tagline: "Multi-Organization Workspace",
    category: "partners",
    priceUsd: 399,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 10,
    maxAssessmentsPerOrg: 100,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    canAccessTransformationSuite: true,
    isWhiteLabel: false,
    description: "Legacy multi-organization tier.",
    features: ["Up to 10 organizations", "Expanded assessment capacity"],
  },
};

export function getEntitlements(tier: string): PlanEntitlements {
  if (tier in PLAN_CATALOG) {
    return PLAN_CATALOG[tier as PlanTier];
  }
  return PLAN_CATALOG.free;
}

export function isSubscriptionActiveTier(tier: string): boolean {
  const ent = getEntitlements(tier);
  return ent.billingMode === "subscription";
}
