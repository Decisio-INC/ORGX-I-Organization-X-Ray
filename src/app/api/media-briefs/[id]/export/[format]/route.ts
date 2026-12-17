import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { getEntitlements } from "@/lib/billing/plans";
import {
  getOrganizationPlanTier,
  requireOrgMembership,
} from "@/lib/db/repository";
import {
  buildMediaMarkdownExport,
  generateMediaPdfBuffer,
  generateMediaPptxBuffer,
} from "@/lib/media/exports";
import { getMediaBriefForUser } from "@/lib/media/repository";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string; format: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, format } = await context.params;
  const brief = getMediaBriefForUser(session.userId, id);
  if (!brief) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { organization } = requireOrgMembership(
    session.userId,
    brief.organizationId
  );
  const tier = getOrganizationPlanTier(organization.id);
  const entitlements = getEntitlements(tier);

  if (format === "json") {
    return new NextResponse(JSON.stringify(brief, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="orgx-media-${brief.id.slice(0, 8)}.json"`,
      },
    });
  }

  if (format === "markdown") {
    const md = buildMediaMarkdownExport(brief, organization.name);
    return new NextResponse(md, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="orgx-media-${brief.id.slice(0, 8)}.md"`,
      },
    });
  }

  if (format === "pdf") {
    if (!entitlements.canExportPdf) {
      return NextResponse.json(
        {
          error: "PDF export requires Explorer ($49), Pro, or Business plan.",
          upgradeUrl: "/pricing",
        },
        { status: 402 }
      );
    }
    try {
      const pdf = await generateMediaPdfBuffer(brief, organization.name);
      return new NextResponse(new Uint8Array(pdf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="orgx-media-${brief.id.slice(0, 8)}.pdf"`,
        },
      });
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("PDF_BROWSER_UNAVAILABLE")) {
        return NextResponse.json(
          {
            error:
              "PDF rendering requires Chromium (use Markdown, JSON, or PowerPoint exports on serverless).",
          },
          { status: 503 }
        );
      }
      throw err;
    }
  }

  if (format === "pptx") {
    if (!entitlements.canExportPptx) {
      return NextResponse.json(
        {
          error: "PowerPoint export requires Pro ($149/mo) or Business plan.",
          upgradeUrl: "/pricing",
        },
        { status: 402 }
      );
    }
    const pptx = await generateMediaPptxBuffer(brief, organization.name);
    return new NextResponse(new Uint8Array(pptx), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="orgx-media-${brief.id.slice(0, 8)}.pptx"`,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}
