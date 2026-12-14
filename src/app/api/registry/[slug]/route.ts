import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import {
  TARGET_STACKS,
  TOKEN_FORMATS,
  compileDesignExport,
  compileTokenFile,
} from "@/lib/compiler";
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

  const designMd = compileDesignExport(
    design,
    "design-md",
    parsed.stack,
    parsed.remix,
    { adoptionMode: parsed.adoptionMode }
  ).content;
  const tokenFile = compileTokenFile(
    design,
    parsed.stack,
    parsed.remix,
    parsed.tokenFormat
  );

  const files = [{ path: "DESIGN.md", content: designMd }];
  if (tokenFile.filename && tokenFile.content) {
    files.push({ path: tokenFile.filename, content: tokenFile.content });
  }

  return NextResponse.json({
    registryVersion: "1.1",
    slug: design.meta.slug,
    title: design.meta.title,
    category: design.meta.category,
    themeMode: design.meta.themeMode,
    supportedStacks: TARGET_STACKS.map((s) => s.id),
    supportedTokenFormats: TOKEN_FORMATS.map((t) => t.id),
    installEndpoints: {
      sh: `/i/${slug}`,
      ps: `/i/${slug}?runner=ps`,
      node: `/i/${slug}?runner=node`,
      raw: `/api/designs/${slug}/raw`,
    },
    tokens: design.tokens,
    files,
  });
}
