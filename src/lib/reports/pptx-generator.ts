import PptxGenJS from "pptxgenjs";
import {
  CanonicalDiagnosticObject,
  CompanyProfileRecord,
  DimensionKey,
} from "../domain/types";

const INK = "0F172A";
const ACCENT = "1D3557";
const MUTED = "475569";
const PAPER = "FAF9F5";
const WHITE = "FFFFFF";
const BORDER = "E2DFD5";

function addSlideHeader(
  slide: PptxGenJS.Slide,
  eyebrow: string,
  title: string,
  orgName: string
) {
  slide.background = { color: PAPER };
  slide.addText(eyebrow.toUpperCase(), {
    x: 0.6,
    y: 0.35,
    w: 8.5,
    h: 0.25,
    fontSize: 9,
    fontFace: "Consolas",
    color: ACCENT,
    bold: true,
  });
  slide.addText(orgName, {
    x: 9.2,
    y: 0.35,
    w: 3.5,
    h: 0.25,
    fontSize: 9,
    fontFace: "Consolas",
    color: MUTED,
    align: "right",
  });
  slide.addText(title, {
    x: 0.6,
    y: 0.62,
    w: 12.1,
    h: 0.55,
    fontSize: 22,
    fontFace: "Georgia",
    color: INK,
    bold: true,
  });
  slide.addShape("line", {
    x: 0.6,
    y: 1.22,
    w: 12.1,
    h: 0,
    line: { color: BORDER, width: 1 },
  });
}

function addDimensionSlide(
  pptx: PptxGenJS,
  diagnostic: CanonicalDiagnosticObject,
  dimKey: DimensionKey,
  eyebrow: string,
  title: string
) {
  const slide = pptx.addSlide();
  addSlideHeader(slide, eyebrow, title, diagnostic.organizationName);

  const dim = diagnostic.dimensions.find((d) => d.dimensionKey === dimKey);
  if (!dim) return;

  slide.addShape("rect", {
    x: 0.6,
    y: 1.45,
    w: 3.4,
    h: 1.5,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  slide.addText(`${dim.score}/100`, {
    x: 0.8,
    y: 1.6,
    w: 3.0,
    h: 0.65,
    fontSize: 30,
    fontFace: "Consolas",
    color: ACCENT,
    bold: true,
  });
  slide.addText(
    `Band: ${dim.maturityBand}\nCoverage: ${dim.evidenceCoverage}% | Conf: ${dim.confidenceScore}%`,
    {
      x: 0.8,
      y: 2.25,
      w: 3.0,
      h: 0.6,
      fontSize: 10,
      color: MUTED,
    }
  );

  const findings = diagnostic.findings.filter((f) => f.dimensionKey === dimKey);
  const evidence = diagnostic.evidenceItems
    .filter((e) => e.dimensionKey === dimKey && e.sourceType === "questionnaire_answer")
    .slice(0, 4);

  const bulletText =
    findings.length > 0
      ? findings
          .slice(0, 3)
          .map((f) => `[${f.epistemicStatus.toUpperCase()}] ${f.title}: ${f.summary}`)
          .join("\n\n")
      : evidence.map((e) => `[${e.polarity.toUpperCase()}] ${e.claim}`).join("\n\n") ||
        "No diagnostic findings recorded for this dimension.";

  slide.addShape("rect", {
    x: 4.2,
    y: 1.45,
    w: 8.5,
    h: 5.2,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  slide.addText(bulletText, {
    x: 4.45,
    y: 1.65,
    w: 8.0,
    h: 4.8,
    fontSize: 11.5,
    color: INK,
    valign: "top",
  });
}

export async function generateExecutivePptxBuffer(
  diagnostic: CanonicalDiagnosticObject,
  profile?: CompanyProfileRecord | null
): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "ORGX — Organizational Intelligence as a Service";
  pptx.title = `${diagnostic.organizationName} — Organization X-Ray`;

  // 1. Title Slide
  const s1 = pptx.addSlide();
  s1.background = { color: ACCENT };
  s1.addText("ORGX · ORGANIZATION X-RAY", {
    x: 0.8,
    y: 1.2,
    w: 11,
    h: 0.4,
    fontSize: 12,
    fontFace: "Consolas",
    color: "CBD5E1",
    bold: true,
  });
  s1.addText(diagnostic.organizationName, {
    x: 0.8,
    y: 1.8,
    w: 11.5,
    h: 1.2,
    fontSize: 38,
    fontFace: "Georgia",
    color: WHITE,
    bold: true,
  });
  s1.addText("See what's broken. Design what comes next.", {
    x: 0.8,
    y: 3.1,
    w: 10,
    h: 0.5,
    fontSize: 18,
    color: "E2E8F0",
  });
  s1.addText(
    `Methodology v${diagnostic.methodologyVersion} | Overall Score: ${diagnostic.overallScore}/100 (${diagnostic.maturityBand})`,
    {
      x: 0.8,
      y: 6.2,
      w: 11.5,
      h: 0.4,
      fontSize: 11,
      fontFace: "Consolas",
      color: "CBD5E1",
    }
  );

  // 2. Executive Summary
  const s2 = pptx.addSlide();
  addSlideHeader(s2, "02 · Executive Summary", "Executive Diagnostic Synthesis", diagnostic.organizationName);
  s2.addShape("rect", {
    x: 0.6,
    y: 1.45,
    w: 12.1,
    h: 2.3,
    fill: { color: WHITE },
    line: { color: BORDER, width: 1 },
  });
  s2.addText(diagnostic.executiveSummary ?? diagnostic.methodologyLabel, {
    x: 0.85,
    y: 1.65,
    w: 11.6,
    h: 1.9,
    fontSize: 14,
    color: INK,
    valign: "top",
  });
  if (profile) {
    s2.addText(
      `Profile: ${profile.industry} · ${profile.headcountBand} employees · Stage: ${profile.growthStage} · Model: ${profile.operatingModelType}\nStated Challenge: ${profile.primaryChallenge}`,
      {
        x: 0.6,
        y: 4.0,
        w: 12.1,
        h: 1.8,
        fontSize: 12,
        color: MUTED,
      }
    );
  }

  // 3. Overall Diagnostic
  const s3 = pptx.addSlide();
  addSlideHeader(s3, "03 · Overall Diagnostic", "Diagnostic Health & Confidence", diagnostic.organizationName);
  const kpis = [
    { label: "OVERALL SCORE", val: `${diagnostic.overallScore}/100` },
    { label: "MATURITY BAND", val: diagnostic.maturityBand },
    { label: "EVIDENCE COVERAGE", val: `${diagnostic.evidenceCoverage}%` },
    { label: "CONFIDENCE SCORE", val: `${diagnostic.confidenceScore}%` },
  ];
  kpis.forEach((k, idx) => {
    const x = 0.6 + idx * 3.1;
    s3.addShape("rect", {
      x,
      y: 1.6,
      w: 2.85,
      h: 2.1,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });
    s3.addText(k.label, {
      x: x + 0.2,
      y: 1.8,
      w: 2.45,
      h: 0.35,
      fontSize: 9,
      fontFace: "Consolas",
      color: MUTED,
    });
    s3.addText(k.val, {
      x: x + 0.2,
      y: 2.35,
      w: 2.45,
      h: 0.7,
      fontSize: 22,
      fontFace: "Consolas",
      color: ACCENT,
      bold: true,
    });
  });

  // 4. Six-Dimension Scorecard
  const s4 = pptx.addSlide();
  addSlideHeader(s4, "04 · Scorecard", "Six-Dimension Organizational Scorecard", diagnostic.organizationName);
  const rows: PptxGenJS.TableRow[] = [
    [
      { text: "Dimension", options: { bold: true, fill: { color: "F2F0E8" } } },
      { text: "Score", options: { bold: true, fill: { color: "F2F0E8" } } },
      { text: "Band", options: { bold: true, fill: { color: "F2F0E8" } } },
      { text: "Coverage", options: { bold: true, fill: { color: "F2F0E8" } } },
      { text: "Confidence", options: { bold: true, fill: { color: "F2F0E8" } } },
    ],
    ...diagnostic.dimensions.map((d) => [
      { text: d.label },
      { text: `${d.score}/100` },
      { text: d.maturityBand },
      { text: `${d.evidenceCoverage}%` },
      { text: `${d.confidenceScore}%` },
    ]),
  ];
  s4.addTable(rows, {
    x: 0.6,
    y: 1.5,
    w: 12.1,
    fontSize: 11,
    color: INK,
    border: { pt: 1, color: BORDER },
  });

  // 5. Main Organizational Findings
  const s5 = pptx.addSlide();
  addSlideHeader(s5, "05 · Key Findings", "Evidence-Linked Diagnostic Findings", diagnostic.organizationName);
  s5.addText(
    diagnostic.findings
      .slice(0, 6)
      .map((f) => `• [${f.epistemicStatus.toUpperCase()}] ${f.title} — ${f.summary}`)
      .join("\n\n"),
    { x: 0.6, y: 1.5, w: 12.1, h: 5.3, fontSize: 11.5, color: INK, valign: "top" }
  );

  // 6–9. Deep-Dive Slides
  addDimensionSlide(pptx, diagnostic, "structure", "06 · Structural Friction", "Organizational Structure Analysis");
  addDimensionSlide(pptx, diagnostic, "decision_making", "07 · Decision Bottlenecks", "Decision-Making & Founder Dependency");
  addDimensionSlide(pptx, diagnostic, "collaboration", "08 · Coordination", "Collaboration & Meeting Load");
  addDimensionSlide(pptx, diagnostic, "operational_flow", "09 · Operations", "Operational Flow & Rework");

  // 10. AI Opportunities
  const s10 = pptx.addSlide();
  addSlideHeader(s10, "10 · AI Opportunities", "Automation & Human-Agent Opportunities", diagnostic.organizationName);
  const oppsText =
    (diagnostic.automationOpportunities ?? [])
      .map(
        (o) =>
          `• ${o.workflowName} (${o.suitabilityScore}/100, ~${o.estimatedHoursSavedWeekly}h/wk)\n  Pattern: ${o.agentPattern}\n  Governance: ${o.governanceRisks}`
      )
      .join("\n\n") || "No automation opportunities specified.";
  s10.addText(oppsText, {
    x: 0.6,
    y: 1.5,
    w: 12.1,
    h: 5.2,
    fontSize: 11.5,
    color: INK,
    valign: "top",
  });

  // 11. Target Operating Model
  const s11 = pptx.addSlide();
  addSlideHeader(s11, "11 · Operating Model", "Target Human-Agent Operating Model", diagnostic.organizationName);
  const tom = diagnostic.targetOperatingModel;
  s11.addText(
    tom
      ? `Transition: ${tom.currentPattern} → ${tom.recommendedPattern}\n\nStructural Shifts:\n${tom.structuralShifts.map((s) => `• ${s}`).join("\n")}\n\nHuman-Agent Boundaries:\n${tom.humanAgentBoundaries.map((b) => `• ${b}`).join("\n")}`
      : "Target operating model not specified.",
    { x: 0.6, y: 1.5, w: 12.1, h: 5.2, fontSize: 12, color: INK, valign: "top" }
  );

  // 12. Strategic Recommendations
  const s12 = pptx.addSlide();
  addSlideHeader(s12, "12 · Recommendations", "Prioritized Strategic Recommendations", diagnostic.organizationName);
  s12.addText(
    diagnostic.recommendations
      .slice(0, 4)
      .map(
        (r) =>
          `• [${r.priority} | ${r.complexity}] ${r.title}\n  Next action: ${r.suggestedNextAction}`
      )
      .join("\n\n") || "All dimensions scored above threshold.",
    { x: 0.6, y: 1.5, w: 12.1, h: 5.2, fontSize: 11.5, color: INK, valign: "top" }
  );

  // 13. 30/60/90-Day Roadmap
  const s13 = pptx.addSlide();
  addSlideHeader(s13, "13 · Roadmap", "30 / 60 / 90-Day Transformation Roadmap", diagnostic.organizationName);
  (diagnostic.transformationRoadmap ?? []).forEach((phase, idx) => {
    const x = 0.6 + idx * 4.1;
    s13.addShape("rect", {
      x,
      y: 1.5,
      w: 3.9,
      h: 5.1,
      fill: { color: WHITE },
      line: { color: BORDER, width: 1 },
    });
    s13.addText(phase.horizon.replace("_", "-").toUpperCase(), {
      x: x + 0.2,
      y: 1.7,
      w: 3.5,
      h: 0.35,
      fontSize: 11,
      fontFace: "Consolas",
      color: ACCENT,
      bold: true,
    });
    s13.addText(
      `${phase.objective}\n\nInitiatives:\n${phase.initiatives.map((i) => `• ${i}`).join("\n")}`,
      {
        x: x + 0.2,
        y: 2.15,
        w: 3.5,
        h: 4.2,
        fontSize: 10.5,
        color: INK,
        valign: "top",
      }
    );
  });

  // 14. Expected Outcomes
  const s14 = pptx.addSlide();
  addSlideHeader(s14, "14 · Expected Outcomes", "Measurable Transformation Signals", diagnostic.organizationName);
  const metricsText =
    (diagnostic.transformationRoadmap ?? [])
      .map(
        (p) =>
          `${p.horizon.replace("_", "-").toUpperCase()}:\n${p.successMetrics.map((m) => `• ${m}`).join("\n")}`
      )
      .join("\n\n") || "Track progress via 90-day Organization X-Ray re-assessment.";
  s14.addText(metricsText, {
    x: 0.6,
    y: 1.5,
    w: 12.1,
    h: 5.2,
    fontSize: 12,
    color: INK,
    valign: "top",
  });

  // 15. Methodology & Limitations
  const s15 = pptx.addSlide();
  addSlideHeader(s15, "15 · Methodology", "Methodology, Limitations & Checksum", diagnostic.organizationName);
  s15.addText(
    `${diagnostic.limitations.map((l) => `• ${l}`).join("\n\n")}\n\nCanonical SHA-256 Checksum:\n${diagnostic.checksum}`,
    {
      x: 0.6,
      y: 1.5,
      w: 12.1,
      h: 5.2,
      fontSize: 11,
      color: MUTED,
      valign: "top",
    }
  );

  const out = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(out) ? out : Buffer.from(out as ArrayBuffer);
}
