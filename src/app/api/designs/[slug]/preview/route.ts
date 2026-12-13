import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug, getDesignPreviewHtml } from "@/lib/registry";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const design = getDesignBySlug(slug);
  const html = getDesignPreviewHtml(slug);

  if (!design || !html) {
    return new NextResponse("Design preview not found", { status: 404 });
  }

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'; frame-ancestors 'self';",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
