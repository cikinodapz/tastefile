import { NextRequest, NextResponse } from "next/server";
import { getDesignBySlug, getDesignPreviewHtml } from "@/lib/registry";
import {
  applyRemixToPreviewHtml,
  compileDesignExport,
  truncateForProPreview,
  type AgentFormat,
  type TargetStack,
} from "@/lib/compiler";
import { DEFAULT_REMIX_STATE, type RemixState } from "@/lib/remix";

const VALID_FORMATS = new Set<AgentFormat>([
  "design-md",
  "prompt",
  "claude-md",
  "cursor-mdc",
  "agents-md",
  "gemini-md",
  "css-tokens",
]);

const VALID_STACKS = new Set<TargetStack>([
  "nextjs-tailwind",
  "react-vite",
  "astro",
  "vanilla-html",
]);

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
    if (design.meta.tier === "pro") {
      return NextResponse.json(
        { error: "Pro license required for full HTML source download.", gated: true },
        { status: 403 }
      );
    }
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

  const format: AgentFormat =
    body.format && VALID_FORMATS.has(body.format as AgentFormat)
      ? (body.format as AgentFormat)
      : "design-md";
  const stack: TargetStack =
    body.stack && VALID_STACKS.has(body.stack as TargetStack)
      ? (body.stack as TargetStack)
      : "nextjs-tailwind";

  const compiled = compileDesignExport(design, format, stack, remix);
  const gated = design.meta.tier === "pro";

  return NextResponse.json({
    filename: compiled.filename,
    content: gated ? truncateForProPreview(compiled.content) : compiled.content,
    gated,
  });
}
