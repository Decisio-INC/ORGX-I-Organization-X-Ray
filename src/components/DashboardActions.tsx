"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";

export function StartAssessmentButton({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    setLoading(true);
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          title: `${organizationName} — Organization X-Ray`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.assessment?.id) {
        router.push(`/assessments/${data.assessment.id}`);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleStart}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#12151C] hover:bg-[#252B38] rounded-[3px] cursor-pointer disabled:opacity-60"
    >
      <Plus className="w-4 h-4" aria-hidden="true" />
      <span>{loading ? "Creating..." : "New X-Ray"}</span>
    </button>
  );
}

type UpgradeTier =
  | "deep_diagnostic"
  | "intelligence"
  | "transformation"
  | "partner_starter"
  | "partner_pro"
  | "white_label";

export function PlanUpgradeSelector({
  organizationId,
  currentTier,
}: {
  organizationId: string;
  currentTier: string;
}) {
  const router = useRouter();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleUpgrade(tier: UpgradeTier) {
    setLoadingTier(tier);
    setMessage(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId, planTier: tier }),
      });
      const data = await res.json();
      if (res.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.mode === "stripe_unconfigured") {
        const simRes = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            organizationId,
            planTier: tier,
            devSimulate: true,
          }),
        });
        if (simRes.ok) {
          setMessage(`Dev mode: ${tier.toUpperCase()} entitlements activated.`);
          router.refresh();
          return;
        }
      }
      setMessage(data.error || "Unable to start checkout.");
    } finally {
      setLoadingTier(null);
    }
  }

  if (currentTier === "white_label" || currentTier === "business") {
    return (
      <span className="text-xs font-mono text-emerald-800">
        All exports &amp; multi-org capacity active
      </span>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {currentTier === "free" && (
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleUpgrade("deep_diagnostic")}
            className="px-2.5 py-1 text-xs font-semibold border border-[#12151C] bg-white text-[#12151C] hover:bg-[#F8F8F5] rounded-[3px] cursor-pointer"
          >
            {loadingTier === "deep_diagnostic"
              ? "Loading..."
              : "Deep Diagnostic ($499)"}
          </button>
        )}
        {(currentTier === "free" ||
          currentTier === "deep_diagnostic" ||
          currentTier === "explorer") && (
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleUpgrade("intelligence")}
            className="px-2.5 py-1 text-xs font-semibold border border-[#A87D2D] bg-[#A87D2D] text-white hover:bg-[#8F6822] rounded-[3px] cursor-pointer"
          >
            {loadingTier === "intelligence"
              ? "Loading..."
              : "ORGX Intelligence ($299/mo)"}
          </button>
        )}
        {currentTier !== "transformation" && (
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleUpgrade("transformation")}
            className="px-2.5 py-1 text-xs font-semibold border border-[#E2DFD6] text-[#12151C] bg-[#F1EFE9] hover:bg-[#E2DFD6] rounded-[3px] cursor-pointer"
          >
            {loadingTier === "transformation"
              ? "Loading..."
              : "Transformation ($999/mo)"}
          </button>
        )}
      </div>
      {message && (
        <p role="status" className="text-[11px] font-mono text-[#5A606B]">
          {message}
        </p>
      )}
    </div>
  );
}
