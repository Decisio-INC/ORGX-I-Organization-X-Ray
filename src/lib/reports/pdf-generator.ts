import { existsSync } from "node:fs";
import { chromium } from "playwright";
import {
  CanonicalDiagnosticObject,
  CompanyProfileRecord,
  DimensionKey,
} from "../domain/types";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function findBrowserExecutable(): string | undefined {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ].filter(Boolean) as string[];

  return candidates.find((p) => existsSync(p));
}

function renderDimensionAnalysisPage(
  diagnostic: CanonicalDiagnosticObject,
  dimKey: DimensionKey,
  sectionNum: string,
  sectionTitle: string
): string {
  const dim = diagnostic.dimensions.find((d) => d.dimensionKey === dimKey);
  if (!dim) return "";
  const findings = diagnostic.findings.filter((f) => f.dimensionKey === dimKey);
  const evidence = diagnostic.evidenceItems.filter(
    (e) => e.dimensionKey === dimKey && e.sourceType === "questionnaire_answer"
  );

  return `
    <section class="page-section">
      <div class="eyebrow">${sectionNum} · DIMENSION DEEP-DIVE</div>
      <h2>${escapeHtml(sectionTitle)}</h2>
      <div class="kpi-row">
        <div class="kpi-card">
          <div class="kpi-label">Score</div>
          <div class="kpi-val">${dim.score}/100</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Maturity Band</div>
          <div class="kpi-val">${escapeHtml(dim.maturityBand)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Evidence Coverage</div>
          <div class="kpi-val">${dim.evidenceCoverage}%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Confidence</div>
          <div class="kpi-val">${dim.confidenceScore}%</div>
        </div>
      </div>

      ${
        findings.length > 0
          ? `<h3>Findings</h3>` +
            findings
              .map(
                (f) => `
          <div class="card">
            <div class="meta-line">Epistemic: ${escapeHtml(f.epistemicStatus.toUpperCase())} · Severity: ${escapeHtml(f.severity.toUpperCase())} · Confidence: ${f.confidence}%</div>
            <h4>${escapeHtml(f.title)}</h4>
            <p>${escapeHtml(f.summary)}</p>
          </div>`
              )
              .join("")
          : ""
      }

      ${
        evidence.length > 0
          ? `<h3>Supporting Evidence Items</h3><ul>${evidence
              .map(
                (e) =>
                  `<li><strong>[${escapeHtml(e.polarity.toUpperCase())}]</strong> ${escapeHtml(e.claim)}</li>`
              )
              .join("")}</ul>`
          : `<p class="muted">No direct questionnaire evidence submitted for this dimension yet.</p>`
      }
    </section>
  `;
}

export function buildExecutiveReportHtml(
  diagnostic: CanonicalDiagnosticObject,
  profile?: CompanyProfileRecord | null
): string {
  const opps = diagnostic.automationOpportunities ?? [];
  const roadmap = diagnostic.transformationRoadmap ?? [];
  const tom = diagnostic.targetOperatingModel;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>ORGX Report — ${escapeHtml(diagnostic.organizationName)}</title>
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.5;
      font-size: 10.5pt;
      margin: 0;
    }
    .cover {
      min-height: 245mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border: 1px solid #e2dfd5;
      padding: 24mm 18mm;
      background: #faf9f5;
      page-break-after: always;
    }
    .badge {
      display: inline-block;
      font-family: monospace;
      font-size: 9pt;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      border: 1px solid #0f172a;
      padding: 4px 10px;
    }
    h1 { font-size: 28pt; line-height: 1.15; margin: 12pt 0; color: #0f172a; }
    h2 { font-size: 17pt; border-bottom: 1.5px solid #1d3557; padding-bottom: 4pt; margin: 0 0 10pt; color: #1d3557; }
    h3 { font-size: 12pt; margin: 12pt 0 6pt; color: #0f172a; }
    h4 { font-size: 10.5pt; margin: 4pt 0; color: #0f172a; }
    .eyebrow { font-family: monospace; font-size: 8.5pt; letter-spacing: 0.12em; color: #64748b; text-transform: uppercase; margin-bottom: 4pt; }
    .page-section { page-break-after: always; padding-top: 4pt; }
    .page-section:last-child { page-break-after: auto; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin: 10pt 0 14pt; }
    .kpi-card { border: 1px solid #e2dfd5; background: #faf9f5; padding: 8pt 10pt; border-radius: 4px; }
    .kpi-label { font-family: monospace; font-size: 7.5pt; text-transform: uppercase; color: #64748b; }
    .kpi-val { font-family: monospace; font-size: 14pt; font-weight: 700; margin-top: 2pt; }
    .card { border: 1px solid #e2dfd5; padding: 10pt 12pt; border-radius: 4px; margin-bottom: 8pt; background: #ffffff; }
    .meta-line { font-family: monospace; font-size: 8pt; color: #475569; margin-bottom: 4pt; }
    table { width: 100%; border-collapse: collapse; margin: 10pt 0; font-size: 9.5pt; }
    th, td { border: 1px solid #cbd5e1; padding: 6pt 8pt; text-align: left; }
    th { background: #f2f0e8; font-weight: 600; font-size: 8.5pt; text-transform: uppercase; }
    .muted { color: #64748b; }
    .checksum { font-family: monospace; font-size: 7.5pt; color: #64748b; word-break: break-all; }
    ul { padding-left: 16pt; margin: 6pt 0; }
    li { margin-bottom: 4pt; }
  </style>
</head>
<body>
  <!-- 1. COVER -->
  <section class="cover">
    <div>
      <span class="badge">ORGX · ORGANIZATION X-RAY</span>
      <p class="eyebrow" style="margin-top: 18pt;">Organizational Intelligence as a Service</p>
      <h1>${escapeHtml(diagnostic.organizationName)}</h1>
      <p style="font-size: 13pt; color: #475569;">Executive Organizational Diagnostic, Friction Analysis &amp; Human-Agent Transformation Blueprint</p>
    </div>
    <div>
      <div class="kpi-row">
        <div class="kpi-card"><div class="kpi-label">Overall Score</div><div class="kpi-val">${diagnostic.overallScore}/100</div></div>
        <div class="kpi-card"><div class="kpi-label">Maturity Band</div><div class="kpi-val">${escapeHtml(diagnostic.maturityBand)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Coverage</div><div class="kpi-val">${diagnostic.evidenceCoverage}%</div></div>
        <div class="kpi-card"><div class="kpi-label">Confidence</div><div class="kpi-val">${diagnostic.confidenceScore}%</div></div>
      </div>
      <p class="checksum">Methodology v${escapeHtml(diagnostic.methodologyVersion)} · Model ${escapeHtml(diagnostic.modelVersion)} · Generated ${escapeHtml(diagnostic.generatedAt)}<br/>Canonical SHA-256: ${escapeHtml(diagnostic.checksum)}</p>
    </div>
  </section>

  <!-- 2. EXECUTIVE SUMMARY -->
  <section class="page-section">
    <div class="eyebrow">02 · EXECUTIVE SUMMARY</div>
    <h2>Executive Intelligence Brief</h2>
    <div class="card">
      <p>${escapeHtml(diagnostic.executiveSummary ?? diagnostic.methodologyLabel)}</p>
    </div>
    <h3>Key Diagnostic Indicators</h3>
    <ul>
      <li><strong>Overall Score:</strong> ${diagnostic.overallScore}/100 (${escapeHtml(diagnostic.maturityBand)} maturity band)</li>
      <li><strong>Structural Contradictions Detected:</strong> ${diagnostic.contradictionCount}</li>
      <li><strong>Evidence Coverage &amp; Confidence:</strong> ${diagnostic.evidenceCoverage}% coverage · ${diagnostic.confidenceScore}% confidence</li>
      <li><strong>QA Verification Status:</strong> ${diagnostic.qaSummary?.passed ? "VERIFIED" : "FILTERED"} (${diagnostic.qaSummary?.verifiedEvidenceLinks ?? 0} verified evidence links)</li>
    </ul>
  </section>

  <!-- 3. COMPANY PROFILE -->
  <section class="page-section">
    <div class="eyebrow">03 · ORGANIZATION CONTEXT</div>
    <h2>Company Profile &amp; Baseline</h2>
    ${
      profile
        ? `<table>
            <tbody>
              <tr><th>Industry</th><td>${escapeHtml(profile.industry)}</td></tr>
              <tr><th>Headcount Band</th><td>${escapeHtml(profile.headcountBand)} employees</td></tr>
              <tr><th>Growth Stage</th><td>${escapeHtml(profile.growthStage)}</td></tr>
              <tr><th>Current Operating Model</th><td>${escapeHtml(profile.operatingModelType)}</td></tr>
              <tr><th>Primary Geography</th><td>${escapeHtml(profile.primaryGeography)}</td></tr>
              <tr><th>Primary Stated Challenge</th><td>${escapeHtml(profile.primaryChallenge)}</td></tr>
            </tbody>
          </table>`
        : `<p class="muted">Company profile context embedded in canonical evidence.</p>`
    }
  </section>

  <!-- 4 & 5. OVERALL SCORE & SIX-DIMENSION SCORECARD -->
  <section class="page-section">
    <div class="eyebrow">04–05 · SIX-DIMENSION SCORECARD</div>
    <h2>Overall &amp; Six-Dimension Assessment</h2>
    <table>
      <thead>
        <tr>
          <th>Dimension</th>
          <th>Score</th>
          <th>Maturity</th>
          <th>Coverage</th>
          <th>Confidence</th>
          <th>Contradictions</th>
        </tr>
      </thead>
      <tbody>
        ${diagnostic.dimensions
          .map(
            (d) => `
          <tr>
            <td><strong>${escapeHtml(d.label)}</strong></td>
            <td>${d.score}/100</td>
            <td>${escapeHtml(d.maturityBand)}</td>
            <td>${d.evidenceCoverage}%</td>
            <td>${d.confidenceScore}%</td>
            <td>${d.contradictions.length}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </section>

  <!-- 6–9. DIMENSION DEEP DIVES -->
  ${renderDimensionAnalysisPage(diagnostic, "structure", "06", "Organizational Structure Analysis")}
  ${renderDimensionAnalysisPage(diagnostic, "decision_making", "07", "Decision Bottleneck Analysis")}
  ${renderDimensionAnalysisPage(diagnostic, "collaboration", "08", "Collaboration & Coordination Analysis")}
  ${renderDimensionAnalysisPage(diagnostic, "operational_flow", "09", "Operational Flow Analysis")}

  <!-- 10. ORGANIZATIONAL DEBT & FRICTION -->
  <section class="page-section">
    <div class="eyebrow">10 · ORGANIZATIONAL DEBT &amp; FRICTION</div>
    <h2>Contradictions, Adaptability &amp; Friction</h2>
    ${renderDimensionAnalysisPage(diagnostic, "adaptability", "10A", "Organizational Adaptability")}
    <h3>Detected Structural Contradictions</h3>
    ${
      diagnostic.contradictions.length > 0
        ? diagnostic.contradictions
            .map(
              (c) => `
          <div class="card">
            <div class="meta-line">${escapeHtml(c.severity.toUpperCase())} · ${escapeHtml(c.questionIds.join(" vs "))}</div>
            <p>${escapeHtml(c.description)}</p>
          </div>`
            )
            .join("")
        : `<p class="muted">No structural contradictions flagged across paired indicators.</p>`
    }
  </section>

  <!-- 11. AI & AUTOMATION OPPORTUNITIES -->
  <section class="page-section">
    <div class="eyebrow">11 · AI &amp; AUTOMATION OPPORTUNITIES</div>
    <h2>AI Readiness &amp; Agentic Automation Portfolio</h2>
    ${
      opps.length > 0
        ? opps
            .map(
              (o) => `
          <div class="card">
            <div class="meta-line">Suitability: ${o.suitabilityScore}/100 · Complexity: ${escapeHtml(o.implementationComplexity.toUpperCase())} · Est. ${o.estimatedHoursSavedWeekly} hrs/wk saved</div>
            <h4>${escapeHtml(o.workflowName)}</h4>
            <p><strong>Pattern:</strong> ${escapeHtml(o.agentPattern)}</p>
            <p><strong>Assumptions:</strong> ${escapeHtml(o.assumptions)}</p>
            <p><strong>Governance Risks:</strong> ${escapeHtml(o.governanceRisks)}</p>
          </div>`
            )
            .join("")
        : `<p class="muted">No automation opportunities recorded.</p>`
    }
  </section>

  <!-- 12. TARGET OPERATING MODEL -->
  <section class="page-section">
    <div class="eyebrow">12 · TARGET OPERATING MODEL</div>
    <h2>Human-Agent Operating Model Design</h2>
    ${
      tom
        ? `<div class="card">
            <p><strong>Transition:</strong> ${escapeHtml(tom.currentPattern)} → <strong>${escapeHtml(tom.recommendedPattern)}</strong></p>
            <h3>Structural Shifts</h3>
            <ul>${tom.structuralShifts.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
            <h3>Human-Agent Operating Boundaries</h3>
            <ul>${tom.humanAgentBoundaries.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
          </div>`
        : `<p class="muted">Target operating model not specified.</p>`
    }
  </section>

  <!-- 13. PRIORITIZED RECOMMENDATIONS -->
  <section class="page-section">
    <div class="eyebrow">13 · PRIORITIZED RECOMMENDATIONS</div>
    <h2>Actionable Strategic Recommendations</h2>
    ${diagnostic.recommendations
      .map(
        (r) => `
      <div class="card">
        <div class="meta-line">Priority: ${escapeHtml(r.priority)} · Complexity: ${escapeHtml(r.complexity.toUpperCase())} · Evidence links: ${r.evidenceIds.length}</div>
        <h4>${escapeHtml(r.title)}</h4>
        <p><strong>What is happening:</strong> ${escapeHtml(r.whatIsHappening)}</p>
        <p><strong>Why it matters:</strong> ${escapeHtml(r.whyItMatters)}</p>
        <p><strong>Expected benefit:</strong> ${escapeHtml(r.expectedBenefit)}</p>
        <p><strong>Next action:</strong> ${escapeHtml(r.suggestedNextAction)}</p>
        <p><strong>Risks &amp; dependencies:</strong> ${escapeHtml(r.risksAndDependencies)}</p>
      </div>`
      )
      .join("")}
  </section>

  <!-- 14. 30/60/90-DAY ROADMAP -->
  <section class="page-section">
    <div class="eyebrow">14 · TRANSFORMATION ROADMAP</div>
    <h2>30 / 60 / 90-Day Execution Plan</h2>
    ${roadmap
      .map(
        (p) => `
      <div class="card">
        <div class="meta-line">${escapeHtml(p.horizon.replace("_", "-").toUpperCase())}</div>
        <h4>${escapeHtml(p.objective)}</h4>
        <ul>${p.initiatives.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
        <p><strong>Success Signals:</strong> ${escapeHtml(p.successMetrics.join(" · "))}</p>
      </div>`
      )
      .join("")}
  </section>

  <!-- 15. METHODOLOGY & LIMITATIONS -->
  <section class="page-section">
    <div class="eyebrow">15 · METHODOLOGY &amp; GOVERNANCE</div>
    <h2>Methodology, Limitations &amp; Audit Integrity</h2>
    <ul>
      ${diagnostic.limitations.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}
    </ul>
    <div class="card">
      <p class="checksum">
        <strong>Canonical Diagnostic Integrity</strong><br/>
        Assessment ID: ${escapeHtml(diagnostic.assessmentId)}<br/>
        Methodology Version: ${escapeHtml(diagnostic.methodologyVersion)}<br/>
        Model Version: ${escapeHtml(diagnostic.modelVersion)}<br/>
        Prompt Version: ${escapeHtml(diagnostic.promptVersion)}<br/>
        SHA-256 Checksum: ${escapeHtml(diagnostic.checksum)}
      </p>
    </div>
  </section>
</body>
</html>`;
}

export async function renderHtmlToPdfBuffer(
  html: string,
  options?: {
    headerTemplate?: string;
    footerTemplate?: string;
    margin?: { top: string; bottom: string; left: string; right: string };
  }
): Promise<Buffer> {
  const executablePath = findBrowserExecutable();
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
    });
  } catch (err) {
    throw new Error(
      `PDF_BROWSER_UNAVAILABLE: ${err instanceof Error ? err.message : "No Chromium executable found"}`
    );
  }

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdfBytes = await page.pdf({
      format: "A4",
      printBackground: true,
      ...(options?.headerTemplate || options?.footerTemplate
        ? {
            displayHeaderFooter: true,
            headerTemplate: options.headerTemplate,
            footerTemplate: options.footerTemplate,
          }
        : {}),
      ...(options?.margin ? { margin: options.margin } : {}),
    });
    return Buffer.from(pdfBytes);
  } finally {
    await browser.close();
  }
}

export async function generateExecutivePdfBuffer(
  diagnostic: CanonicalDiagnosticObject,
  profile?: CompanyProfileRecord | null
): Promise<Buffer> {
  const html = buildExecutiveReportHtml(diagnostic, profile);
  return renderHtmlToPdfBuffer(html, {
    headerTemplate: `<div style="font-size:7pt;font-family:monospace;color:#64748b;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>ORGX — Organization X-Ray</span><span>${escapeHtml(diagnostic.organizationName)}</span></div>`,
    footerTemplate: `<div style="font-size:7pt;font-family:monospace;color:#64748b;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>Proprietary Diagnostic Indicator v${escapeHtml(diagnostic.methodologyVersion)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
    margin: {
      top: "18mm",
      bottom: "18mm",
      left: "14mm",
      right: "14mm",
    },
  });
}
