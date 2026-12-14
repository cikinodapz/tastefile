import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import { compileDesignExport, compileTokenFile } from "@/lib/compiler";
import { parseCompileSearchParams } from "@/lib/compiler/query";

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
    const tokenOut = compileTokenFile(
      design,
      parsed.stack,
      parsed.remix,
      parsed.tokenFormat
    );
    if (!tokenOut.filename || !tokenOut.content) {
      return new NextResponse("", {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    return new NextResponse(tokenOut.content, {
      status: 200,
      headers: {
        "Content-Type": tokenOut.mimeType,
        "Content-Disposition": `inline; filename="${tokenOut.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const compiled = compileDesignExport(
    design,
    parsed.format,
    parsed.stack,
    parsed.remix,
    {
      adoptionMode: parsed.adoptionMode,
      tokenFormat: parsed.tokenFormat,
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
