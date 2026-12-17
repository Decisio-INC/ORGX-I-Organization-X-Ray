import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listOrgDesignsForOrg } from "@/lib/org-designer/repository";
import { OrgDesignerClient } from "@/components/OrgDesignerClient";

export const metadata: Metadata = {
  title: "AI Organization Designer",
  description:
    "Generate alternative organizational structures, squad topologies, human-agent roles, and decision rights adapted to your context.",
};

async function OrgDesignerContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
  }));

  const initialBlueprints =
    session && orgOptions.length > 0
      ? listOrgDesignsForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <OrgDesignerClient
      organizations={orgOptions}
      initialBlueprints={initialBlueprints}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function OrgDesignerPage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          AI Organization Designer · Target Operating Models
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Architect Adaptive, Human-Agent Operating Models
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Reorganizing around static departmental boxes preserves the very
            silos that slow execution. The AI Organization Designer anchors your
            diagnostic telemetry and primary constraints to model three distinct
            operating topologies—evaluating cross-functional value streams,
            embedded platform teams, and streamlined human-agent units.
          </p>
          <p>
            For each structural option, inspect explicit span-of-control shifts,
            delegated two-way-door decision rights, where bounded AI agents
            augment team capacity, and concrete transition risks before altering
            reporting lines.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading AI Organization Designer...
          </div>
        }
      >
        <OrgDesignerContent />
      </Suspense>
    </div>
  );
}
