import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug } from "@/lib/registry";
import { compileDesignExport } from "@/lib/compiler";
import { DEFAULT_REMIX_STATE } from "@/lib/remix";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const design = getDesignBySlug(slug);
  if (!design) {
    return NextResponse.json({ error: "Design not found" }, { status: 404 });
  }

  const isFree = design.meta.tier === "free";
  const designMd = isFree
    ? compileDesignExport(design, "design-md", "nextjs-tailwind", DEFAULT_REMIX_STATE)
        .content
    : null;
  const tokensCss = isFree
    ? compileDesignExport(design, "css-tokens", "nextjs-tailwind", DEFAULT_REMIX_STATE)
        .content
    : null;

  return NextResponse.json({
    registryVersion: "1.0",
    slug: design.meta.slug,
    title: design.meta.title,
    tier: design.meta.tier,
    category: design.meta.category,
    tokens: design.tokens,
    files: isFree
      ? [
          { path: "DESIGN.md", content: designMd },
          { path: `${slug}-tokens.css`, content: tokensCss },
        ]
      : [],
    requiresAuth: !isFree,
  });
}
