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
      <header className="max-w-3xl space-y-4 border-b border-[var(--border-hairline)] pb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)] font-semibold">
          Video-to-Intelligence · Structured Synthesis
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[var(--ink-primary)] leading-tight">
          Turn Authorized Videos, Podcasts &amp; Webinars into Organizational Intelligence
        </h1>
        <div className="space-y-3 text-base text-[var(--ink-secondary)] leading-relaxed">
          <p>
            Executive town halls, strategic offsites, and domain briefings hold
            vital diagnostic clues about cross-functional friction and emerging
            priorities—yet hours of recordings rarely convert into shared
            operating decisions.
          </p>
          <p>
            Following explicit rights attestation, Video-to-Intelligence distills
            raw transcripts into structured frameworks, organizational
            bottlenecks, strategic theses, and concrete next actions—ready for
            board distribution via Markdown, JSON, PDF, and 15-slide PowerPoint
            exports.
          </p>
        </div>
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
