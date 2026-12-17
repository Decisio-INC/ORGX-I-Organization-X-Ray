import { NextResponse } from "next/server";
import { FICTIONAL_SAMPLE_COMPANY } from "@/lib/domain/sample-report";
import { generateExecutivePdfBuffer } from "@/lib/reports/pdf-generator";

export async function GET() {
  try {
    const pdf = await generateExecutivePdfBuffer(
      FICTIONAL_SAMPLE_COMPANY.diagnostic,
      FICTIONAL_SAMPLE_COMPANY.profile
    );

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="orgx-sample-report-veloce.pdf"',
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("PDF_BROWSER_UNAVAILABLE")) {
      return NextResponse.json(
        {
          error:
            "PDF rendering requires Chromium (use PowerPoint export or print the web sample report).",
        },
        { status: 503 }
      );
    }
    throw err;
  }
}
