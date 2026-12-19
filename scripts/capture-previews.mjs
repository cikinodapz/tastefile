import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const VIEWPORT = { width: 1200, height: 1500 };

function parseArgs(argv) {
  let onlySlug = null;
  let outDir = path.join(process.cwd(), "public", "previews");

  for (const arg of argv) {
    if (arg.startsWith("--slug=")) {
      onlySlug = arg.slice("--slug=".length).trim() || null;
    } else if (arg.startsWith("--out=")) {
      const raw = arg.slice("--out=".length).trim();
      if (raw) outDir = path.resolve(process.cwd(), raw);
    }
  }

  return { onlySlug, outDir };
}

function collectPreviews(designsDir, onlySlug) {
  if (!fs.existsSync(designsDir)) {
    return [];
  }

  return fs
    .readdirSync(designsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => !onlySlug || slug === onlySlug)
    .sort()
    .map((slug) => ({
      slug,
      previewPath: path.join(designsDir, slug, "preview.html"),
    }))
    .filter((item) => fs.existsSync(item.previewPath));
}

async function main() {
  const { onlySlug, outDir } = parseArgs(process.argv.slice(2));

  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.log("Playwright is not installed locally; skipping static preview capture.");
    console.log("Install without modifying package.json: npm i --no-save playwright && npx playwright install chromium");
    process.exit(0);
  }

  const designsDir = path.join(process.cwd(), "designs");
  const targets = collectPreviews(designsDir, onlySlug);
  if (targets.length === 0) {
    console.log("No designs/*/preview.html files matched; nothing to capture.");
    process.exit(0);
  }

  fs.mkdirSync(outDir, { recursive: true });

  const browser = await playwright.chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    for (const { slug, previewPath } of targets) {
      const url = pathToFileURL(previewPath).href;
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
      await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {});
      await page
        .evaluate(() => Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]))
        .catch(() => {});

      const outFile = path.join(outDir, `${slug}.png`);
      await page.screenshot({ path: outFile, type: "png", fullPage: false });
      console.log(`Captured ${path.relative(process.cwd(), outFile)} (${VIEWPORT.width}x${VIEWPORT.height})`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(`Preview capture failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
