import { Metadata } from "next";
import { Suspense } from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { listOrganizationsForUser } from "@/lib/db/repository";
import { listMediaBriefsForOrg } from "@/lib/media/repository";
import { MediaIntelligenceClient } from "@/components/MediaIntelligenceClient";

export const metadata: Metadata = {
  title: "Video-to-Intelligence",
  description:
    "Transform authorized videos, podcasts, webinars, and transcripts into executive summaries, frameworks, and organizational recommendations.",
};

async function MediaContent() {
  const session = await getCurrentSession();
  const orgs = session ? listOrganizationsForUser(session.userId) : [];
  const orgOptions = orgs.map((o) => ({
    id: o.organization.id,
    name: o.organization.name,
    planTier: o.planTier,
  }));

  const initialBriefs =
    session && orgOptions.length > 0
      ? listMediaBriefsForOrg(session.userId, orgOptions[0].id)
      : [];

  return (
    <MediaIntelligenceClient
      organizations={orgOptions}
      initialBriefs={initialBriefs}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function MediaIntelligencePage() {
  return (
    <div className="max-w-[76rem] mx-auto px-5 py-14 space-y-10">
      <header className="max-w-3xl space-y-3 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Product 3 · Video-to-Intelligence
        </p>
        <h1 className="font-serif text-4xl font-semibold">
          Turn Authorized Videos, Podcasts &amp; Webinars into Organizational Intelligence
        </h1>
        <p className="text-lg text-[var(--ink-secondary)]">
          Extract key ideas, concepts, strategic insights, and actionable
          recommendations—ready for export to PDF, PowerPoint, Markdown, and JSON.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="text-sm text-[var(--ink-muted)]">
            Loading Video-to-Intelligence workspace...
          </div>
        }
      >
        <MediaContent />
      </Suspense>
    </div>
  );
}
