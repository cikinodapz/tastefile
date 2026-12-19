import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug, getDesignPreviewHtml } from "@/lib/registry";
import {
  applyRemixToPreviewHtml,
  compileDesignExport,
} from "@/lib/compiler";
import {
  resolveValidAdoptionMode,
  resolveValidFormat,
  resolveValidSpecPath,
  resolveValidStack,
  resolveValidTokenFormat,
} from "@/lib/compiler/query";
import { DEFAULT_REMIX_STATE, type RemixState } from "@/lib/remix";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const design = getDesignBySlug(slug);
  if (!design) {
    return NextResponse.json({ error: "Design not found" }, { status: 404 });
  }

  let body: {
    format?: string;
    stack?: string;
    kind?: "compiled" | "source-html";
    adoptionMode?: string;
    tokenFormat?: string;
    specPath?: string;
    remix?: Partial<RemixState>;
  } = {};

  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const remix: RemixState = {
    ...DEFAULT_REMIX_STATE,
    ...(body.remix ?? {}),
  };

  if (body.kind === "source-html") {
    const rawHtml = getDesignPreviewHtml(slug);
    if (!rawHtml) {
      return NextResponse.json({ error: "Source HTML missing" }, { status: 404 });
    }
    const baked = applyRemixToPreviewHtml(rawHtml, design, remix);
    return NextResponse.json({
      filename: `${slug}-source.html`,
      content: baked,
      gated: false,
    });
  }

  const adoptionMode = resolveValidAdoptionMode(body.adoptionMode, "greenfield");
  const format = resolveValidFormat(body.format, "design-md");
  const stack = resolveValidStack(
    body.stack,
    adoptionMode === "existing" ? "agnostic" : "nextjs-tailwind"
  );
  const tokenFormat = resolveValidTokenFormat(body.tokenFormat, stack);
  const specPath = resolveValidSpecPath(body.specPath, design.meta.slug);

  const compiled = compileDesignExport(design, format, stack, remix, {
    adoptionMode,
    tokenFormat,
    specPath,
  });

  return NextResponse.json({
    filename: compiled.filename,
    content: compiled.content,
    mimeType: compiled.mimeType,
    gated: false,
  });
}
