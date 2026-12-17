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
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 5 · AI Organization Designer
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Design Adaptive, Human-Agent Operating Models
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Generate and compare three concrete organizational structures—complete
          with squad boundaries, decision rights, agent copilots, and migration
          trade-offs.
        </p>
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
