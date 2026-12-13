import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export async function GET() {
  const cliPath = path.join(process.cwd(), "scripts", "tastefile.mjs");
  if (!fs.existsSync(cliPath)) {
    return NextResponse.json({ error: "CLI script not found" }, { status: 404 });
  }
  const source = fs.readFileSync(cliPath, "utf8");
  return new NextResponse(source, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
