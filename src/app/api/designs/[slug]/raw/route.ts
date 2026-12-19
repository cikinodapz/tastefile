import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import {
  compileDesignExport,
  compileTokenFile,
  getTokenFilename,
  getTokenMimeType,
} from "@/lib/compiler";
import {
  parseCompileSearchParams,
  resolveValidSpecPath,
} from "@/lib/compiler/query";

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

  if (parsed.format === "css-tokens") {
    const content = compileTokenFile(design, parsed.remix, parsed.tokenFormat);
    const filename = getTokenFilename(design.meta.slug, parsed.tokenFormat);
    if (!filename || !content) {
      return new NextResponse("", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": getTokenMimeType(parsed.tokenFormat),
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const specPath = resolveValidSpecPath(
    req.nextUrl.searchParams.get("specPath"),
    design.meta.slug
  );

  const compiled = compileDesignExport(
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

  return new NextResponse(compiled.content, {
    status: 200,
    headers: {
      "Content-Type": compiled.mimeType,
      "Content-Disposition": `inline; filename="${compiled.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
