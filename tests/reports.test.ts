import assert from "node:assert/strict";
import test from "node:test";
import { FICTIONAL_SAMPLE_COMPANY } from "../src/lib/domain/sample-report";
import {
  buildExecutiveReportHtml,
  generateExecutivePdfBuffer,
} from "../src/lib/reports/pdf-generator";
import { generateExecutivePptxBuffer } from "../src/lib/reports/pptx-generator";

test("executive HTML report escapes untrusted input and embeds canonical checksum", () => {
  const html = buildExecutiveReportHtml(
    {
      ...FICTIONAL_SAMPLE_COMPANY.diagnostic,
      organizationName: '<script>alert("xss")</script> Acme Corp',
    },
    FICTIONAL_SAMPLE_COMPANY.profile
  );

  assert.equal(html.includes("<script>"), false);
  assert.ok(html.includes("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; Acme Corp"));
  assert.ok(html.includes(FICTIONAL_SAMPLE_COMPANY.diagnostic.checksum));
});

test("PowerPoint generator builds valid 15-slide PPTX archive from canonical diagnostic", async () => {
  const buf = await generateExecutivePptxBuffer(
    FICTIONAL_SAMPLE_COMPANY.diagnostic,
    FICTIONAL_SAMPLE_COMPANY.profile
  );
  assert.ok(buf.byteLength > 10_000);
  // PPTX is a ZIP archive starting with PK\x03\x04
  assert.equal(buf.subarray(0, 2).toString("utf8"), "PK");
  assert.ok(buf.toString("latin1").includes("ppt/slides/slide15.xml"));
});

test("Playwright PDF generator produces valid multi-page executive PDF buffer", async () => {
  const buf = await generateExecutivePdfBuffer(
    FICTIONAL_SAMPLE_COMPANY.diagnostic,
    FICTIONAL_SAMPLE_COMPANY.profile
  );
  assert.ok(buf.byteLength > 20_000);
  assert.equal(buf.subarray(0, 5).toString("utf8"), "%PDF-");
});
