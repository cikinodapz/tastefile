import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import { buildStarterPackManifest } from "@/lib/compiler";
import {
  parseCompileSearchParams,
  resolveValidSpecPath,
} from "@/lib/compiler/query";
import { createZipArchive } from "@/lib/zip";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const design = getDesignBySlug(slug);
  if (!design) {
    return NextResponse.json({ error: "Design not found" }, { status: 404 });
  }

  const parsed = parseCompileSearchParams(
    req.nextUrl.searchParams,
    design.meta.themeMode
  );
  const specPath = resolveValidSpecPath(
    req.nextUrl.searchParams.get("specPath"),
    design.meta.slug
  );

  const files = buildStarterPackManifest(
    design,
    parsed.format,
    parsed.stack,
    parsed.remix,
    {
      adoptionMode: parsed.adoptionMode,
      tokenFormat: parsed.tokenFormat,
      specPath,
    }
  );

  const zipBytes = createZipArchive(
    files.map((file) => ({
      name: file.path,
      content: file.content,
    }))
  );

  return new NextResponse(Buffer.from(zipBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${design.meta.slug}-tastefile-pack.zip"`,
      "Content-Length": String(zipBytes.byteLength),
      "Cache-Control": "no-store",
    },
  });
}
