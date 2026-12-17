import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About ORGX & Institutional Mandate",
  description:
    "Born global, AI-native organizational intelligence engineered for leaders transforming complex adaptive enterprises.",
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-12 sm:py-16">
      <div className="max-w-3xl mb-10 space-y-4">
        <div className="flex items-center gap-3">
          <span className="inline-block w-8 h-[2px] bg-[#A87D2D]" aria-hidden="true" />
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#8F6822]">
            Institutional Mandate &amp; Architecture
          </p>
        </div>
        <h1 className="font-serif text-3xl sm:text-[42px] font-bold text-[#12151C] leading-[1.12]">
          Built for Leaders Reshaping How Modern Organizations Operate
        </h1>
        <p className="font-serif text-lg sm:text-xl text-[#5A606B] italic">
          Organizational Intelligence as a Service — “See what&apos;s broken.
          Design what comes next.”
        </p>
        <p className="text-base text-[#333842] leading-relaxed">
          ORGX replaces manual, intuition-led advisory cycles with software
          engineered from the ground up around complex adaptive systems science,
          distributed decision rights, and human-agent operating-model design.
        </p>
      </div>

      <hr className="orgx-hair mb-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <div className="border border-[#E2DFD6] border-t-2 border-t-[#A87D2D] bg-[#F8F8F5] p-6 space-y-3 shadow-[0_18px_38px_rgba(18,21,28,0.06)]">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#8F6822]">
              Design Discipline
            </p>
            <h2 className="font-serif text-xl font-bold text-[#12151C]">
              Deterministic Rules + Bounded Specialist Agents
            </h2>
            <p className="text-xs text-[#333842] leading-relaxed">
              Every ORGX score is calculated by versioned code—never invented
              by a language model. AI specialists synthesize evidence while
              strictly tagging Fact, Inference, and Hypothesis.
            </p>
          </div>
          <div className="border border-[#E2DFD6] bg-[#F1EFE9] p-5 text-xs text-[#333842] leading-relaxed">
            <p className="font-mono font-bold uppercase tracking-[0.12em] text-[#12151C] mb-2">
              Governance Principle
            </p>
            <p>
              ORGX evaluates organizational structures, decision rights, and
              workflow bottlenecks—never individual employee performance.
            </p>
          </div>
        </aside>

        <article className="lg:col-span-8 space-y-6 text-base text-[#333842] leading-[1.78]">
          <p className="font-serif text-lg sm:text-[19px] text-[#12151C] leading-relaxed">
            Organizations rarely stall because leaders lack ambition or talent.
            They stall when operating models, decision rights, and coordination
            flows fall behind the scale and velocity of the company.
          </p>
          <p>
            Most scaling enterprises respond to coordination complexity with
            20th-century mechanistic reflexes: adding management layers,
            multiplying synchronous status reviews, and routing reversible
            operating choices back through the founder. Meanwhile, unstandardized
            workflows turn ad-hoc AI experiments into isolated noise rather than
            durable operating leverage.
          </p>
          <p>
            <strong className="text-[#12151C]">ORGX</strong> bridges the gap
            between complex adaptive systems thinking and self-service software.
            Our platform guides leadership teams through the complete value
            chain—from a complimentary 5-minute Health Check to full diagnostic
            audits, longitudinal intelligence tracking, and human-agent
            operating-model redesign.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#333842]">
            <li>From rigid hierarchies to modular value streams.</li>
            <li>From centralized bottlenecks to explicit two-way-door decision rights.</li>
            <li>From meeting gridlock to evidence-backed operational flow.</li>
            <li>From human-only execution to well-governed human-agent operating models.</li>
          </ul>
        </article>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/health-check" className="orgx-btn-gold">
          Start Free 5-Min Health Check
        </Link>
        <Link href="/product" className="orgx-btn-primary">
          Explore Organization X-Ray
        </Link>
        <Link href="/pricing" className="orgx-btn-outline">
          View Plans &amp; Licensing
        </Link>
      </div>
    </div>
  );
}
