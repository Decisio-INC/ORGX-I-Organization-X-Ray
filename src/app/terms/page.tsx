import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service and diagnostic scope disclaimers for ORGX.",
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
      <h1 className="font-serif text-4xl font-semibold">Terms of Service</h1>
      <p className="text-sm font-mono text-[var(--ink-muted)]">
        Effective Date: December 2026
      </p>
      <div className="space-y-4 text-sm text-[var(--ink-secondary)] leading-relaxed">
        <p>
          ORGX provides automated organizational intelligence, proprietary
          diagnostic indicators, and strategic recommendations on a self-service
          software basis.
        </p>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)] pt-2">
          1. Advisory & Diagnostic Scope
        </h2>
        <p>
          Diagnostic scores and AI-generated recommendations are decision-support
          inputs, not legal, financial, HR, or employment advice. Leadership
          retains sole responsibility for organizational and personnel decisions.
        </p>
        <h2 className="text-lg font-semibold text-[var(--ink-primary)] pt-2">
          2. Account Responsibility
        </h2>
        <p>
          Customers are responsible for maintaining authorized access to their
          organization workspace and ensuring submitted inputs do not violate
          confidentiality obligations.
        </p>
      </div>
    </div>
  );
}
