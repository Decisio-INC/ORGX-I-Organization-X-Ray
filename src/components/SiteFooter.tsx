import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] mt-20">
      <div className="max-w-[76rem] mx-auto px-5 py-12 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-widest uppercase px-2 py-0.5 border border-[var(--ink-primary)] rounded-sm">
              ORGX
            </span>
            <span className="text-sm font-semibold text-[var(--ink-primary)]">
              Organizational Intelligence as a Service
            </span>
          </div>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md leading-relaxed">
            See what&apos;s broken. Design what comes next. Built for founders and
            executive teams transitioning from centralized control to adaptive,
            evidence-governed human-agent operating models.
          </p>
          <p className="text-xs font-mono text-[var(--ink-muted)]">
            Canonical Schema v1.1.0 · Methodology v1.0.0 · Proprietary Diagnostic Indicators
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-3">
            Platform
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/product" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Organization X-Ray
              </Link>
            </li>
            <li>
              <Link href="/radar" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Future of Work Radar
              </Link>
            </li>
            <li>
              <Link href="/media-intelligence" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Video-to-Intelligence
              </Link>
            </li>
            <li>
              <Link href="/ai-readiness" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                AI Readiness Assessment
              </Link>
            </li>
            <li>
              <Link href="/org-designer" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                AI Organization Designer
              </Link>
            </li>
            <li>
              <Link href="/team-simulator" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Human-Agent Team Simulator
              </Link>
            </li>
            <li>
              <Link href="/roi-calculator" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                AI Automation ROI Calculator
              </Link>
            </li>
            <li>
              <Link href="/futures-simulator" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Strategic Futures Simulator
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/sample-report" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Sample Report
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Pricing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-3">
            Company & Governance
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                About
              </Link>
            </li>
            <li>
              <Link href="/insights" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Insights & Research
              </Link>
            </li>
            <li>
              <Link href="/faq" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
                Operations Console
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
