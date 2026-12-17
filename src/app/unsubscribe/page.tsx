"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";

const subscribeNoop = () => () => {};

export default function UnsubscribePage() {
  const leadId = useSyncExternalStore(
    subscribeNoop,
    () => new URLSearchParams(window.location.search).get("lead"),
    () => null
  );
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleUpdate(unsubscribe: boolean, marketingConsent: boolean) {
    if (!leadId) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/leads/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, unsubscribe, marketingConsent }),
      });
      if (res.ok) {
        setStatus(
          unsubscribe
            ? "You have been unsubscribed from all optional ORGX educational & marketing sequences."
            : "Your communication preferences have been updated."
        );
      } else {
        setStatus("Unable to locate your preference record.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-5 py-16">
      <div className="bg-white border border-[#E2DFD6] border-t-2 border-t-[#A87D2D] p-8 space-y-5">
        <p className="text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#8F6822]">
          Communication Preferences
        </p>
        <h1 className="font-serif text-3xl font-bold text-[#12151C]">
          Manage Email &amp; Briefing Consent
        </h1>
        <p className="text-sm text-[#333842] leading-relaxed">
          We keep transactional delivery of requested diagnostics strictly
          separate from optional educational briefings and follow-up insights.
          You can inspect, pause, or revoke marketing consent below at any time.
        </p>

        {!leadId ? (
          <p className="text-sm text-[#5A606B]">
            Use the preference link inside your diagnostic summary email, or
            manage account privacy inside your{" "}
            <Link href="/dashboard" className="underline text-[#12151C]">
              Dashboard
            </Link>
            .
          </p>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleUpdate(true, false)}
              className="orgx-btn-primary disabled:opacity-60"
            >
              Unsubscribe From Sequences
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleUpdate(false, true)}
              className="orgx-btn-outline disabled:opacity-60"
            >
              Enable Briefings
            </button>
          </div>
        )}

        {status && (
          <p
            role="status"
            className="text-sm text-[#12151C] bg-[#F8F8F5] border border-[#E2DFD6] p-3"
          >
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
