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
      <div className="max-w-3xl mb-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="inline-block w-8 h-[2px] bg-[#9E1B1B]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9E1B1B]">
            Institutional Mandate &amp; Architecture
          </p>
        </div>
        <h1 className="font-serif text-3xl sm:text-[42px] font-bold text-[#14253A] leading-[1.12]">
          Built for Leaders Reshaping How Modern Organizations Operate
        </h1>
        <p className="font-serif text-lg sm:text-xl text-[#475868] italic mt-3">
          Organizational Intelligence as a Service
        </p>
      </div>

      <hr className="rri-hair mb-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <aside className="lg:col-span-4 space-y-4">
          <div className="border border-[#D4CEC2] bg-[#FCFBF8] p-6 space-y-3 shadow-[0_18px_38px_rgba(20,37,58,0.08)]">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E1B1B]">
              Design Discipline
            </p>
            <h2 className="font-serif text-xl font-bold text-[#14253A]">
              Deterministic Rules + Bounded Specialist Agents
            </h2>
            <p className="text-xs text-[#30343B] leading-relaxed">
              Every ORGX score is calculated by versioned code—never invented
              by a language model. AI specialists synthesize evidence while
              strictly tagging Fact, Inference, and Hypothesis.
            </p>
          </div>
          <div className="border border-[#DCD6CA] bg-[#F6F4EE] p-5 text-xs text-[#30343B] leading-relaxed">
            <p className="font-bold uppercase tracking-[0.12em] text-[#14253A] mb-2">
              Governance Principle
            </p>
            <p>
              ORGX evaluates organizational structures, decision rights, and
              workflow bottlenecks—never individual employee performance.
            </p>
          </div>
        </aside>

        <article className="lg:col-span-8 space-y-6 text-base text-[#30343B] leading-[1.78]">
          <p className="font-serif text-lg sm:text-[19px] text-[#14253A] leading-relaxed">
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
            <strong className="text-[#14253A]">ORGX</strong> bridges the gap
            between complex adaptive systems thinking and self-service software.
            Our platform guides leadership teams through the complete value
            chain—from a complimentary 5-minute Health Check to full diagnostic
            audits, longitudinal intelligence tracking, and human-agent
            operating-model redesign.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#30343B]">
            <li>From rigid hierarchies to modular value streams.</li>
            <li>From centralized bottlenecks to explicit two-way-door decision rights.</li>
            <li>From meeting gridlock to evidence-backed operational flow.</li>
            <li>From human-only execution to well-governed human-agent operating models.</li>
          </ul>
        </article>
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/health-check" className="rri-btn-crimson">
          Start Free 5-Min Health Check
        </Link>
        <Link href="/product" className="rri-btn-primary">
          Explore Organization X-Ray
        </Link>
        <Link href="/pricing" className="rri-btn-outline">
          View Plans &amp; Licensing
        </Link>
      </div>
    </div>
  );
}
