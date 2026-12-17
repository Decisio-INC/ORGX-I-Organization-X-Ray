import { NextResponse } from "next/server";
import { FICTIONAL_SAMPLE_COMPANY } from "@/lib/domain/sample-report";
import { generateExecutivePptxBuffer } from "@/lib/reports/pptx-generator";

export async function GET() {
  const pptx = await generateExecutivePptxBuffer(
    FICTIONAL_SAMPLE_COMPANY.diagnostic,
    FICTIONAL_SAMPLE_COMPANY.profile
  );

  return new NextResponse(new Uint8Array(pptx), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition":
        'attachment; filename="orgx-sample-deck-veloce.pptx"',
    },
  });
}
