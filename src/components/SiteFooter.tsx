import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-[#475868] bg-[#EAEEF2] text-[#354350] mt-20">
      <div className="max-w-[78rem] mx-auto px-5 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
        <div className="md:col-span-5 space-y-4">
          <div className="space-y-2.5">
            <Link href="/" className="inline-flex items-center no-underline">
              <span className="inline-flex items-center gap-3">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 44 44"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 block"
                >
                  <rect x="0" y="0" width="44" height="44" fill="#14253A" />
                  <rect x="0" y="40" width="44" height="4" fill="#9E1B1B" />
                  <text
                    x="22"
                    y="27"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontFamily="Georgia, 'Times New Roman', serif"
                    fontWeight="700"
                    fontSize="18"
                    letterSpacing="-1"
                  >
                    OX
                  </text>
                </svg>
                <span className="flex flex-col justify-center gap-[4px]">
                  <span className="font-serif font-bold tracking-tight text-[18px] leading-[0.9] text-[#14253A]">
                    ORGX
                  </span>
                  <span className="font-sans font-bold uppercase text-[#9E1B1B] text-[8.5px] leading-none tracking-[0.24em]">
                    Organizational Intelligence
                  </span>
                </span>
              </span>
            </Link>
            <p className="text-xs font-medium tracking-wide text-[#546677]">
              From Organizational Diagnosis to Continuous Transformation
            </p>
          </div>
          <p className="text-sm leading-relaxed text-[#354350] max-w-md">
            See what&apos;s broken. Design what comes next. Built for founders,
            COOs, and transformation leaders transitioning to adaptive,
            human-agent operating models.
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#475868] mb-4">
            Intelligence Suite
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/health-check" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                Free 5-Min Health Check
              </Link>
            </li>
            <li>
              <Link href="/product" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                ORGX Deep Diagnostic
              </Link>
            </li>
            <li>
              <Link href="/radar" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                Future of Work Radar
              </Link>
            </li>
            <li>
              <Link href="/media-intelligence" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                Video-to-Intelligence
              </Link>
            </li>
            <li>
              <Link href="/ai-readiness" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                AI Readiness Assessment
              </Link>
            </li>
            <li>
              <Link href="/org-designer" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                AI Organization Designer
              </Link>
            </li>
            <li>
              <Link href="/team-simulator" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                Human-Agent Team Simulator
              </Link>
            </li>
            <li>
              <Link href="/roi-calculator" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                AI Automation ROI Calculator
              </Link>
            </li>
            <li>
              <Link href="/futures-simulator" className="text-[#354350] hover:text-[#9E1B1B] no-underline">
                Strategic Futures Simulator
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#475868] mb-4">
            Platform
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/pricing" className="text-[#354350] hover:text-[#9E1B1B]">
                Offers &amp; Pricing
              </Link>
            </li>
            <li>
              <Link href="/sample-report" className="text-[#354350] hover:text-[#9E1B1B]">
                Sample Diagnostic
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="text-[#354350] hover:text-[#9E1B1B]">
                Methodology
              </Link>
            </li>
            <li>
              <Link href="/insights" className="text-[#354350] hover:text-[#9E1B1B]">
                Insights &amp; Research
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-[#354350] hover:text-[#9E1B1B]">
                About ORGX
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#475868] mb-4">
            Governance
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/faq" className="text-[#354350] hover:text-[#9E1B1B]">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-[#354350] hover:text-[#9E1B1B]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-[#354350] hover:text-[#9E1B1B]">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/unsubscribe" className="text-[#354350] hover:text-[#9E1B1B]">
                Email Preferences
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-[#354350] hover:text-[#9E1B1B]">
                Operations Console
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#CFD7DF] bg-[#E4E9EF]">
        <div className="max-w-[78rem] mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#475868]">
          <span>© 2026 ORGX · Organizational Intelligence as a Service</span>
          <span>Methodology v1.0.0 · Proprietary Diagnostic Indicators</span>
        </div>
      </div>
    </footer>
  );
}
