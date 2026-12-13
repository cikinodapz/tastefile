import { NextResponse } from "next/server";
import { getAllDesigns } from "@/lib/registry";

export async function GET() {
  const designs = getAllDesigns().map((d) => ({
    meta: d.meta,
    tokens: d.tokens,
    sectionsCount: d.sections.length,
  }));
  return NextResponse.json({ designs });
}
