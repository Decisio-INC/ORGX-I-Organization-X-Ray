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
      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
    >
      <Plus className="w-4 h-4" aria-hidden="true" />
      <span>{loading ? "Creating..." : "New X-Ray"}</span>
    </button>
  );
}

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

  async function handleUpgrade(tier: "explorer" | "pro" | "business") {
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
        // Explicit dev-mode fallback confirmation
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

  if (currentTier === "business") {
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
            onClick={() => handleUpgrade("explorer")}
            className="px-2.5 py-1 text-xs font-semibold border border-[var(--border-strong)] rounded bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {loadingTier === "explorer" ? "Upgrading..." : "Unlock PDF ($49)"}
          </button>
        )}
        {(currentTier === "free" || currentTier === "explorer") && (
          <button
            type="button"
            disabled={loadingTier !== null}
            onClick={() => handleUpgrade("pro")}
            className="px-2.5 py-1 text-xs font-semibold border border-[var(--accent-primary)] text-[var(--accent-primary)] rounded bg-white hover:bg-blue-50/40 cursor-pointer"
          >
            {loadingTier === "pro" ? "Upgrading..." : "Upgrade Pro ($149/mo)"}
          </button>
        )}
      </div>
      {message && (
        <p role="status" className="text-[11px] font-mono text-[var(--ink-muted)]">
          {message}
        </p>
      )}
    </div>
  );
}
