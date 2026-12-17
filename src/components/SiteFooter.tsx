import Link from "next/link";
import { OrgxLogo } from "./OrgxLogo";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-[#A87D2D] bg-[#12151C] text-[#D1D5DB] mt-20">
      <div className="max-w-[78rem] mx-auto px-5 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
        <div className="md:col-span-5 space-y-4">
          <div className="space-y-2.5">
            <Link href="/" className="inline-flex items-center no-underline">
              <OrgxLogo theme="dark" subtitle="Organization X-Ray" />
            </Link>
            <p className="text-xs font-mono tracking-wide text-[#D9B25F]">
              From Organizational Diagnosis to Continuous Human-Agent Transformation
            </p>
          </div>
          <p className="text-sm leading-relaxed text-[#9CA3AF] max-w-md">
            See what&apos;s broken. Design what comes next. Built for founders,
            COOs, and transformation leaders scaling adaptive, human-agent
            operating models without legacy consulting overhead.
          </p>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D9B25F] mb-4">
            Intelligence Suite
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/health-check" className="text-[#9CA3AF] hover:text-white no-underline">
                Free 5-Min Health Check
              </Link>
            </li>
            <li>
              <Link href="/product" className="text-[#9CA3AF] hover:text-white no-underline">
                ORGX Deep Diagnostic
              </Link>
            </li>
            <li>
              <Link href="/radar" className="text-[#9CA3AF] hover:text-white no-underline">
                Future of Work Radar
              </Link>
            </li>
            <li>
              <Link href="/media-intelligence" className="text-[#9CA3AF] hover:text-white no-underline">
                Video-to-Intelligence
              </Link>
            </li>
            <li>
              <Link href="/ai-readiness" className="text-[#9CA3AF] hover:text-white no-underline">
                AI Readiness Assessment
              </Link>
            </li>
            <li>
              <Link href="/org-designer" className="text-[#9CA3AF] hover:text-white no-underline">
                AI Organization Designer
              </Link>
            </li>
            <li>
              <Link href="/team-simulator" className="text-[#9CA3AF] hover:text-white no-underline">
                Human-Agent Team Simulator
              </Link>
            </li>
            <li>
              <Link href="/roi-calculator" className="text-[#9CA3AF] hover:text-white no-underline">
                AI Automation ROI Calculator
              </Link>
            </li>
            <li>
              <Link href="/futures-simulator" className="text-[#9CA3AF] hover:text-white no-underline">
                Strategic Futures Simulator
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D9B25F] mb-4">
            Platform
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/pricing" className="text-[#9CA3AF] hover:text-white">
                Offers &amp; Pricing
              </Link>
            </li>
            <li>
              <Link href="/sample-report" className="text-[#9CA3AF] hover:text-white">
                Sample Diagnostic
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="text-[#9CA3AF] hover:text-white">
                Methodology
              </Link>
            </li>
            <li>
              <Link href="/insights" className="text-[#9CA3AF] hover:text-white">
                Research &amp; Briefs
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-[#9CA3AF] hover:text-white">
                About ORGX
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[#D9B25F] mb-4">
            Governance
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/faq" className="text-[#9CA3AF] hover:text-white">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-[#9CA3AF] hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/unsubscribe" className="text-[#9CA3AF] hover:text-white">
                Email Preferences
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-[#9CA3AF] hover:text-white">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-[#9CA3AF] hover:text-white">
                Operations &amp; CRM
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#252B38]">
        <div className="max-w-[78rem] mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <span>
            © 2026 ORGX — Organizational Intelligence as a Service. Born Global.
          </span>
          <span>
            Organizational structures &amp; workflows evaluated — never individual employees.
          </span>
        </div>
      </div>
    </footer>
  );
}
