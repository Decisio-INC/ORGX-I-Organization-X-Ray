import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-strong)] bg-[var(--bg-footer)] text-[var(--ink-primary)] mt-20">
      <div className="max-w-[76rem] mx-auto px-5 py-14 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold tracking-widest uppercase px-2 py-0.5 bg-[var(--brand-blue)] text-white rounded-sm">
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
          <p className="text-xs font-mono text-[var(--brand-blue)] font-medium">
            Canonical Schema v1.1.0 · Methodology v1.0.0 · Proprietary Diagnostic Indicators
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-blue)] mb-3">
            Platform
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/product" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Organization X-Ray
              </Link>
            </li>
            <li>
              <Link href="/radar" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Future of Work Radar
              </Link>
            </li>
            <li>
              <Link href="/media-intelligence" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Video-to-Intelligence
              </Link>
            </li>
            <li>
              <Link href="/ai-readiness" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                AI Readiness Assessment
              </Link>
            </li>
            <li>
              <Link href="/org-designer" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                AI Organization Designer
              </Link>
            </li>
            <li>
              <Link href="/team-simulator" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Human-Agent Team Simulator
              </Link>
            </li>
            <li>
              <Link href="/roi-calculator" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                AI Automation ROI Calculator
              </Link>
            </li>
            <li>
              <Link href="/futures-simulator" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Strategic Futures Simulator
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/sample-report" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Sample Report
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Pricing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-blue)] mb-3">
            Company & Governance
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link href="/insights" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Insights & Research
              </Link>
            </li>
            <li>
              <Link href="/faq" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-[var(--ink-secondary)] hover:text-[var(--brand-blue)] transition-colors">
                Operations Console
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
