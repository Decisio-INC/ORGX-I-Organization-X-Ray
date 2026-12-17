"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { MEDIA_SOURCE_TYPES, MediaBriefRecord } from "@/lib/media/types";

interface OrgOption {
  id: string;
  name: string;
  planTier: string;
}

export function MediaIntelligenceClient({
  organizations,
  initialBriefs,
  isAuthenticated,
}: {
  organizations: OrgOption[];
  initialBriefs: MediaBriefRecord[];
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [organizationId, setOrganizationId] = useState(
    organizations[0]?.id ?? ""
  );
  const [sourceType, setSourceType] = useState<string>("webinar");
  const [title, setTitle] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [transcriptOrNotes, setTranscriptOrNotes] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [briefs, setBriefs] = useState<MediaBriefRecord[]>(initialBriefs);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/media-briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId,
          sourceType,
          title,
          sourceUrl: sourceUrl.trim() || null,
          transcriptOrNotes,
          authorizedRightsConfirmed: authorized,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to extract intelligence.");
        return;
      }
      setBriefs((prev) => [data.brief, ...prev]);
      setTitle("");
      setSourceUrl("");
      setTranscriptOrNotes("");
      setAuthorized(false);
      router.refresh();
    } catch {
      setError("Network error while extracting intelligence.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Sign in to extract organizational intelligence from media
        </h2>
        <p className="text-sm text-[var(--ink-secondary)]">
          Submit authorized videos, podcasts, webinars, or transcripts to
          extract structured frameworks, strategic insights, and exportable
          PDF/PPTX/Markdown deliverables.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/auth/sign-up"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
          >
            Create Account
          </Link>
          <Link
            href="/auth/sign-in"
            className="px-5 py-2.5 text-sm font-semibold border border-[var(--border-strong)] rounded-md bg-white"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-8 space-y-4">
        <p className="text-sm text-[var(--ink-secondary)]">
          Create an organization profile first so extracted intelligence is
          contextualized to your operating model.
        </p>
        <Link
          href="/onboarding"
          className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[var(--accent-primary)] rounded-md"
        >
          Create Organization Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 md:p-8 space-y-5">
        <h2 id="media-form-heading" className="font-serif text-2xl font-semibold">
          Submit Authorized Media or Transcript
        </h2>

        <div aria-live="polite">
          {error && (
            <p
              role="alert"
              className="text-sm text-red-800 bg-red-50 border border-red-200 rounded px-3.5 py-2.5"
            >
              {error}
            </p>
          )}
        </div>

        <form
          method="POST"
          action="/api/media-briefs"
          aria-labelledby="media-form-heading"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="media-org" className="text-sm font-semibold">
                Target Organization <span aria-hidden="true">*</span>
              </label>
              <select
                id="media-org"
                name="organizationId"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} ({o.planTier})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="media-type" className="text-sm font-semibold">
                Source Format <span aria-hidden="true">*</span>
              </label>
              <select
                id="media-type"
                name="sourceType"
                value={sourceType}
                onChange={(e) => setSourceType(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              >
                {MEDIA_SOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="media-title" className="text-sm font-semibold">
                Brief Title <span aria-hidden="true">*</span>
              </label>
              <input
                id="media-title"
                name="title"
                type="text"
                required
                minLength={3}
                placeholder="e.g., Q4 Scaling Keynote / Leadership Podcast"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="media-url" className="text-sm font-semibold">
                Authorized Source URL (optional)
              </label>
              <input
                id="media-url"
                name="sourceUrl"
                type="url"
                placeholder="https://..."
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="media-transcript" className="text-sm font-semibold">
              Transcript, Keynote Notes, or Authorized Text{" "}
              <span aria-hidden="true">*</span>
            </label>
            <span id="transcript-hint" className="text-xs text-[var(--ink-muted)]">
              Paste at least 30 characters of transcript or structured notes for
              agent extraction.
            </span>
            <textarea
              id="media-transcript"
              name="transcriptOrNotes"
              rows={6}
              required
              minLength={30}
              aria-describedby="transcript-hint"
              value={transcriptOrNotes}
              onChange={(e) => setTranscriptOrNotes(e.target.value)}
              className="px-3.5 py-2.5 border border-[var(--border-strong)] rounded-md bg-white"
            />
          </div>

          <div className="flex items-start gap-2.5">
            <input
              id="media-auth-rights"
              name="authorizedRightsConfirmed"
              type="checkbox"
              required
              checked={authorized}
              onChange={(e) => setAuthorized(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[var(--accent-primary)]"
            />
            <label htmlFor="media-auth-rights" className="text-xs text-[var(--ink-secondary)]">
              I confirm our organization is authorized to process this content
              for internal intelligence extraction.{" "}
              <span aria-hidden="true">*</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-6 py-3 text-sm font-semibold text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] rounded-md cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? "Extracting Structured Intelligence..."
              : "Extract Organizational Intelligence"}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold">
          Extracted Intelligence Library ({briefs.length})
        </h2>
        {briefs.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            No media intelligence briefs extracted yet. Submit a transcript or
            webinar notes above.
          </p>
        ) : (
          <div className="space-y-6">
            {briefs.map((b) => (
              <article
                key={b.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-6 space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <span className="font-mono text-xs uppercase text-[var(--accent-primary)]">
                      {b.sourceType} · {b.modelVersion}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold mt-1">
                      {b.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/api/media-briefs/${b.id}/export/markdown`}
                      className="px-3 py-1.5 text-xs font-semibold border border-[var(--border-strong)] rounded bg-[var(--bg-subtle)]"
                    >
                      Markdown
                    </a>
                    <a
                      href={`/api/media-briefs/${b.id}/export/json`}
                      className="px-3 py-1.5 text-xs font-mono border border-[var(--border-strong)] rounded bg-white"
                    >
                      JSON
                    </a>
                    <a
                      href={`/api/media-briefs/${b.id}/export/pdf`}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[var(--accent-primary)] rounded"
                    >
                      PDF
                    </a>
                    <a
                      href={`/api/media-briefs/${b.id}/export/pptx`}
                      className="px-3 py-1.5 text-xs font-semibold border border-[var(--accent-primary)] text-[var(--accent-primary)] rounded bg-white"
                    >
                      PowerPoint
                    </a>
                  </div>
                </div>

                <p className="text-sm text-[var(--ink-secondary)]">
                  <strong className="text-[var(--ink-primary)]">
                    Executive Summary:
                  </strong>{" "}
                  {b.executiveSummary}
                </p>

                <div className="grid gap-5 md:grid-cols-2 text-xs">
                  <div className="space-y-1.5">
                    <h4 className="font-mono uppercase text-[var(--ink-muted)]">
                      Key Ideas
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)]">
                      {b.keyIdeas.map((k, idx) => (
                        <li key={idx}>{k}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-mono uppercase text-[var(--ink-muted)]">
                      Concepts &amp; Frameworks
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)]">
                      {b.conceptsAndFrameworks.map((c, idx) => (
                        <li key={idx}>
                          <strong className="text-[var(--ink-primary)]">
                            {c.name}:
                          </strong>{" "}
                          {c.explanation}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-mono uppercase text-[var(--ink-muted)]">
                      Organizational Implications
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)]">
                      {b.organizationalImplications.map((o, idx) => (
                        <li key={idx}>{o}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-mono uppercase text-[var(--ink-muted)]">
                      Actionable Recommendations
                    </h4>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)]">
                      {b.actionableRecommendations.map((r, idx) => (
                        <li key={idx}>
                          <strong className="text-[var(--ink-primary)]">
                            [{r.priority} · {r.ownerRole}]
                          </strong>{" "}
                          {r.action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
