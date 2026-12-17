import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-sky-200/15 bg-[#07162c] text-slate-200 mt-20">
      <div className="max-w-[76rem] mx-auto px-5 py-14 grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold tracking-widest uppercase px-2 py-0.5 border border-sky-300/50 bg-sky-500/10 text-white rounded-sm">
              ORGX
            </span>
            <span className="text-sm font-semibold text-white">
              Organizational Intelligence as a Service
            </span>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            See what&apos;s broken. Design what comes next. Built for founders and
            executive teams transitioning from centralized control to adaptive,
            evidence-governed human-agent operating models.
          </p>
          <p className="text-xs font-mono text-sky-300/80">
            Canonical Schema v1.1.0 · Methodology v1.0.0 · Proprietary Diagnostic Indicators
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-3">
            Platform
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/product" className="text-slate-300 hover:text-white transition-colors">
                Organization X-Ray
              </Link>
            </li>
            <li>
              <Link href="/radar" className="text-slate-300 hover:text-white transition-colors">
                Future of Work Radar
              </Link>
            </li>
            <li>
              <Link href="/media-intelligence" className="text-slate-300 hover:text-white transition-colors">
                Video-to-Intelligence
              </Link>
            </li>
            <li>
              <Link href="/ai-readiness" className="text-slate-300 hover:text-white transition-colors">
                AI Readiness Assessment
              </Link>
            </li>
            <li>
              <Link href="/org-designer" className="text-slate-300 hover:text-white transition-colors">
                AI Organization Designer
              </Link>
            </li>
            <li>
              <Link href="/team-simulator" className="text-slate-300 hover:text-white transition-colors">
                Human-Agent Team Simulator
              </Link>
            </li>
            <li>
              <Link href="/roi-calculator" className="text-slate-300 hover:text-white transition-colors">
                AI Automation ROI Calculator
              </Link>
            </li>
            <li>
              <Link href="/futures-simulator" className="text-slate-300 hover:text-white transition-colors">
                Strategic Futures Simulator
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/sample-report" className="text-slate-300 hover:text-white transition-colors">
                Sample Report
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="text-slate-300 hover:text-white transition-colors">
                Pricing
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-3">
            Company & Governance
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-slate-300 hover:text-white transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link href="/insights" className="text-slate-300 hover:text-white transition-colors">
                Insights & Research
              </Link>
            </li>
            <li>
              <Link href="/faq" className="text-slate-300 hover:text-white transition-colors">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-slate-300 hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-slate-300 hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-slate-300 hover:text-white transition-colors">
                Operations Console
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
