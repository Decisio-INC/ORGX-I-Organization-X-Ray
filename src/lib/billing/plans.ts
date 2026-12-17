export const PLAN_TIERS = ["free", "explorer", "pro", "business"] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export interface PlanEntitlements {
  tier: PlanTier;
  name: string;
  priceUsd: number;
  billingMode: "free" | "one_time" | "subscription";
  cadenceLabel: string;
  maxOrganizations: number;
  maxAssessmentsPerOrg: number;
  canExportPdf: boolean;
  canExportPptx: boolean;
  canCompareAssessments: boolean;
  canAccessRadarBriefings: boolean;
  description: string;
  features: string[];
}

export const PLAN_CATALOG: Record<PlanTier, PlanEntitlements> = {
  free: {
    tier: "free",
    name: "Free",
    priceUsd: 0,
    billingMode: "free",
    cadenceLabel: "Preview",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 2,
    canExportPdf: false,
    canExportPptx: false,
    canCompareAssessments: false,
    canAccessRadarBriefings: false,
    description:
      "Experience the diagnostic intake and inspect your initial structural preview.",
    features: [
      "Company profile onboarding",
      "6-dimension diagnostic preview",
      "Public Future of Work Radar signal feed",
    ],
  },
  explorer: {
    tier: "explorer",
    name: "Explorer",
    priceUsd: 49,
    billingMode: "one_time",
    cadenceLabel: "one-time",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 3,
    canExportPdf: true,
    canExportPptx: false,
    canCompareAssessments: false,
    canAccessRadarBriefings: false,
    description:
      "Complete X-Ray diagnostic for founders tackling immediate growth bottlenecks.",
    features: [
      "Full 6-dimension adaptive assessment",
      "Interactive diagnostic & friction dashboard",
      "Contradiction & founder-bottleneck detection",
      "Downloadable PDF executive report",
    ],
  },
  pro: {
    tier: "pro",
    name: "Pro",
    priceUsd: 149,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 1,
    maxAssessmentsPerOrg: 25,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    description:
      "Continuous organizational intelligence & Future of Work Radar briefings.",
    features: [
      "Multiple assessments & longitudinal history",
      "PDF & 15-slide PowerPoint board exports",
      "Personalized Future of Work Radar briefings",
      "30/60/90-day roadmap tracking",
    ],
  },
  business: {
    tier: "business",
    name: "Business",
    priceUsd: 399,
    billingMode: "subscription",
    cadenceLabel: "/ month",
    maxOrganizations: 10,
    maxAssessmentsPerOrg: 100,
    canExportPdf: true,
    canExportPptx: true,
    canCompareAssessments: true,
    canAccessRadarBriefings: true,
    description:
      "Multi-organization intelligence for fractional COOs, studios, and scale-ups.",
    features: [
      "Up to 10 organizations & workspaces",
      "Expanded assessment & Radar briefing capacity",
      "Cross-assessment comparison & history",
      "PDF & PowerPoint executive reporting",
    ],
  },
};

export function getEntitlements(tier: string): PlanEntitlements {
  if (tier in PLAN_CATALOG) {
    return PLAN_CATALOG[tier as PlanTier];
  }
  return PLAN_CATALOG.free;
}
