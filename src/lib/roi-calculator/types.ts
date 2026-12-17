import { z } from "zod";

export const CalculateRoiInputSchema = z.object({
  organizationId: z.string().min(1),
  workflowName: z.string().trim().min(3).max(140),
  runsPerWeek: z.number().int().min(1).max(50000),
  manualMinutesPerRun: z.number().min(1).max(480),
  fullyLoadedHourlyRateUsd: z.number().min(15).max(500),
  automationCaptureRatePct: z.number().min(10).max(95),
  humanReviewMinutesPerRun: z.number().min(0).max(120),
  implementationCostUsd: z.number().min(0).max(500000),
  monthlyToolAndLlmCostUsd: z.number().min(0).max(100000),
  monthlyMaintenanceHours: z.number().min(0).max(200),
  riskLevel: z.enum(["low", "medium", "high"]),
});

export type CalculateRoiInput = z.infer<typeof CalculateRoiInputSchema>;

export interface RoiSensitivityScenario {
  label: "Conservative" | "Base Case" | "Optimistic";
  captureRatePct: number;
  annualNetBenefitUsd: number;
  roiPct: number;
  paybackMonths: number | null;
}

export interface RoiAnalysisRecord {
  id: string;
  organizationId: string;
  workflowName: string;
  modelVersion: string;
  annualGrossSavingsUsd: number;
  annualTotalCostUsd: number;
  annualNetBenefitUsd: number;
  roiPct: number;
  paybackMonths: number | null;
  hoursReclaimedYearly: number;
  scenarios: RoiSensitivityScenario[];
  explicitAssumptions: string[];
  risksAndControls: string[];
  checksum: string;
  createdAt: string;
}
