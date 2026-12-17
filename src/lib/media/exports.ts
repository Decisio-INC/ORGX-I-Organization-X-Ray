import PptxGenJS from "pptxgenjs";
import { renderHtmlToPdfBuffer } from "../reports/pdf-generator";
import { MediaBriefRecord } from "./types";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildMediaMarkdownExport(
  brief: MediaBriefRecord,
  organizationName: string
): string {
  return `# ${brief.title}
**Organization:** ${organizationName}  
**Source Type:** ${brief.sourceType}${brief.sourceUrl ? ` (${brief.sourceUrl})` : ""}  
**Model:** ${brief.modelVersion} · **Checksum:** \`${brief.checksum}\`

## Executive Summary
${brief.executiveSummary}

## Key Ideas
${brief.keyIdeas.map((k) => `- ${k}`).join("\n")}

## Concepts & Frameworks
${brief.conceptsAndFrameworks.map((c) => `- **${c.name}:** ${c.explanation}`).join("\n")}

## Strategic Insights
${brief.strategicInsights.map((s) => `- ${s}`).join("\n")}

## Organizational Implications
${brief.organizationalImplications.map((o) => `- ${o}`).join("\n")}

## Actionable Recommendations
${brief.actionableRecommendations.map((r) => `- **[${r.priority}] (${r.ownerRole}):** ${r.action}`).join("\n")}

## Structured Knowledge
- **Topics:** ${brief.structuredKnowledge.topics.join(", ")}
- **Entities:** ${brief.structuredKnowledge.entitiesMentioned.join(", ")}
- **Open Questions:**
${brief.structuredKnowledge.openQuestions.map((q) => `  - ${q}`).join("\n")}
`;
}

export function buildMediaPdfHtml(
  brief: MediaBriefRecord,
  organizationName: string
): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(brief.title)}</title>
  <style>
    @page { size: A4; margin: 18mm 16mm; }
    body { font-family: 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.5; font-size: 10.5pt; }
    .eyebrow { font-family: monospace; font-size: 8.5pt; letter-spacing: 0.12em; color: #1d3557; text-transform: uppercase; }
    h1 { font-size: 22pt; margin: 6pt 0 10pt; }
    h2 { font-size: 13pt; color: #1d3557; border-bottom: 1px solid #cbd5e1; padding-bottom: 3pt; margin-top: 16pt; }
    .box { background: #faf9f5; border: 1px solid #e2dfd5; padding: 10pt; border-radius: 4px; margin: 8pt 0; }
    ul { padding-left: 16pt; }
    li { margin-bottom: 4pt; }
    .meta { font-family: monospace; font-size: 8pt; color: #64748b; }
  </style>
</head>
<body>
  <div class="eyebrow">ORGX · VIDEO-TO-INTELLIGENCE BRIEF</div>
  <h1>${escapeHtml(brief.title)}</h1>
  <p class="meta">Organization: ${escapeHtml(organizationName)} · Source: ${escapeHtml(brief.sourceType)} · Model: ${escapeHtml(brief.modelVersion)}</p>

  <h2>Executive Summary</h2>
  <div class="box">${escapeHtml(brief.executiveSummary)}</div>

  <h2>Key Ideas</h2>
  <ul>${brief.keyIdeas.map((k) => `<li>${escapeHtml(k)}</li>`).join("")}</ul>

  <h2>Concepts &amp; Frameworks</h2>
  <ul>${brief.conceptsAndFrameworks.map((c) => `<li><strong>${escapeHtml(c.name)}:</strong> ${escapeHtml(c.explanation)}</li>`).join("")}</ul>

  <h2>Strategic Insights</h2>
  <ul>${brief.strategicInsights.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>

  <h2>Organizational Implications</h2>
  <ul>${brief.organizationalImplications.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul>

  <h2>Actionable Recommendations</h2>
  <ul>${brief.actionableRecommendations.map((r) => `<li><strong>[${escapeHtml(r.priority)} · ${escapeHtml(r.ownerRole)}]:</strong> ${escapeHtml(r.action)}</li>`).join("")}</ul>

  <h2>Structured Knowledge &amp; Open Questions</h2>
  <div class="box">
    <p><strong>Topics:</strong> ${escapeHtml(brief.structuredKnowledge.topics.join(", "))}</p>
    <p><strong>Entities:</strong> ${escapeHtml(brief.structuredKnowledge.entitiesMentioned.join(", "))}</p>
    <p><strong>Open Questions:</strong></p>
    <ul>${brief.structuredKnowledge.openQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join("")}</ul>
  </div>
  <p class="meta">Canonical SHA-256: ${escapeHtml(brief.checksum)}</p>
</body>
</html>`;
}

export async function generateMediaPdfBuffer(
  brief: MediaBriefRecord,
  organizationName: string
): Promise<Buffer> {
  const html = buildMediaPdfHtml(brief, organizationName);
  return renderHtmlToPdfBuffer(html);
}

export async function generateMediaPptxBuffer(
  brief: MediaBriefRecord,
  organizationName: string
): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = brief.title;

  const addSlide = (eyebrow: string, heading: string, body: string) => {
    const s = pptx.addSlide();
    s.background = { color: "FAF9F5" };
    s.addText(eyebrow.toUpperCase(), {
      x: 0.6,
      y: 0.35,
      w: 11,
      h: 0.3,
      fontSize: 9,
      fontFace: "Consolas",
      color: "1D3557",
      bold: true,
    });
    s.addText(heading, {
      x: 0.6,
      y: 0.7,
      w: 12,
      h: 0.5,
      fontSize: 22,
      fontFace: "Georgia",
      color: "0F172A",
      bold: true,
    });
    s.addText(body, {
      x: 0.6,
      y: 1.4,
      w: 12,
      h: 5.4,
      fontSize: 12.5,
      color: "0F172A",
      valign: "top",
    });
  };

  addSlide(
    `ORGX VIDEO-TO-INTELLIGENCE · ${organizationName}`,
    brief.title,
    `Executive Summary:\n${brief.executiveSummary}\n\nSource Type: ${brief.sourceType}\nModel: ${brief.modelVersion}`
  );
  addSlide(
    "02 · Key Ideas & Frameworks",
    "Core Ideas and Conceptual Models",
    `Key Ideas:\n${brief.keyIdeas.map((k) => `• ${k}`).join("\n")}\n\nConcepts & Frameworks:\n${brief.conceptsAndFrameworks.map((c) => `• ${c.name}: ${c.explanation}`).join("\n")}`
  );
  addSlide(
    "03 · Organizational Implications",
    "Strategic Insights & Org Impact",
    `Strategic Insights:\n${brief.strategicInsights.map((s) => `• ${s}`).join("\n")}\n\nOrganizational Implications:\n${brief.organizationalImplications.map((o) => `• ${o}`).join("\n")}`
  );
  addSlide(
    "04 · Execution & Open Questions",
    "Actionable Recommendations",
    `Recommendations:\n${brief.actionableRecommendations.map((r) => `• [${r.priority} | ${r.ownerRole}] ${r.action}`).join("\n")}\n\nOpen Questions:\n${brief.structuredKnowledge.openQuestions.map((q) => `• ${q}`).join("\n")}`
  );

  const out = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(out) ? out : Buffer.from(out as ArrayBuffer);
}
