import { z } from "zod";

export const MACRO_REGIMES = [
  "expansion",
  "volatile_transition",
  "contraction",
] as const;

export type MacroRegime = (typeof MACRO_REGIMES)[number];

export const DISRUPTION_VELOCITIES = [
  "gradual",
  "moderate",
  "exponential",
] as const;

export type DisruptionVelocity = (typeof DISRUPTION_VELOCITIES)[number];

export const SimulateFuturesInputSchema = z.object({
  organizationId: z.string().min(1),
  horizonMonths: z.union([
    z.literal(6),
    z.literal(12),
    z.literal(24),
    z.literal(36),
  ]),
  macroRegime: z.enum(MACRO_REGIMES),
  aiDisruptionVelocity: z.enum(DISRUPTION_VELOCITIES),
  targetGrowthPct: z.number().min(0).max(300),
  strategicThesis: z.string().trim().min(10).max(600),
});

export type SimulateFuturesInput = z.infer<typeof SimulateFuturesInputSchema>;

export interface FutureScenarioItem {
  scenarioKey: string;
  name: string;
  probabilityHypothesis: string;
  projectedResilienceIndex: number;
  operatingModelStress: "Low" | "Moderate" | "High" | "Critical";
  structuralBreakingPoint: string;
  earlyWarningSignals: string[];
  preCommittedTriggerAction: string;
}

export interface StrategicFuturesRecord {
  id: string;
  organizationId: string;
  horizonMonths: number;
  macroRegime: MacroRegime;
  aiDisruptionVelocity: DisruptionVelocity;
  targetGrowthPct: number;
  modelVersion: string;
  baselineResilienceScore: number;
  scenarios: FutureScenarioItem[];
  strategicHedges: string[];
  checksum: string;
  createdAt: string;
}
