import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Data protection, tenant isolation, and GDPR governance for ORGX.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold">Privacy Policy</h1>
      <p className="text-sm font-mono text-[var(--ink-muted)]">
        Effective Date: December 2026
      </p>
      <div className="space-y-4 text-sm text-[var(--ink-secondary)] leading-relaxed">
        <p>
          ORGX collects only the organizational and account data required to
          deliver your diagnostics, store assessment history, and generate your
          requested deliverables.
        </p>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)] pt-2">
          1. Strict Tenant Isolation & Security
        </h2>
        <p>
          All assessment answers, company profiles, and diagnostic objects are
          isolated per organization using server-side membership verification
          and PostgreSQL Row Level Security (RLS) policies in production.
        </p>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)] pt-2">
          2. AI Model Training & Ethical Boundaries
        </h2>
        <p>
          Customer diagnostic data is never used to train external AI models
          without explicit opt-in consent. ORGX does not generate individual
          employee performance rankings or employment decisions.
        </p>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)] pt-2">
          3. GDPR Rights & Deletion
        </h2>
        <p>
          You may request export or permanent deletion of your account and
          organization diagnostic records at any time.
        </p>
      </div>
    </div>
  );
}
