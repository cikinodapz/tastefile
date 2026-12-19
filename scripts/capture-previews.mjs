import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_WIDTH = 960;
const DEFAULT_HEIGHT = 1200;
const DEFAULT_FORMAT = "jpg";
const DEFAULT_QUALITY = 86;

function parseArgs(argv) {
  let onlySlug = null;
  let outDir = path.join(process.cwd(), "public", "previews");
  let width = DEFAULT_WIDTH;
  let height = DEFAULT_HEIGHT;
  let format = DEFAULT_FORMAT;
  let quality = DEFAULT_QUALITY;
  let executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || null;
  let playwrightModule = null;

  for (const arg of argv) {
    if (arg.startsWith("--slug=")) {
      onlySlug = arg.slice("--slug=".length).trim() || null;
    } else if (arg.startsWith("--out=")) {
      const raw = arg.slice("--out=".length).trim();
      if (raw) outDir = path.resolve(process.cwd(), raw);
    } else if (arg.startsWith("--width=")) {
      const parsed = Number.parseInt(arg.slice("--width=".length), 10);
      if (Number.isFinite(parsed) && parsed >= 320) width = parsed;
    } else if (arg.startsWith("--height=")) {
      const parsed = Number.parseInt(arg.slice("--height=".length), 10);
      if (Number.isFinite(parsed) && parsed >= 320) height = parsed;
    } else if (arg.startsWith("--format=")) {
      const raw = arg.slice("--format=".length).trim().toLowerCase();
      if (raw === "png" || raw === "jpg" || raw === "jpeg") {
        format = raw === "jpeg" ? "jpg" : raw;
      }
    } else if (arg.startsWith("--quality=")) {
      const parsed = Number.parseInt(arg.slice("--quality=".length), 10);
      if (Number.isFinite(parsed) && parsed >= 40 && parsed <= 100) quality = parsed;
    } else if (arg.startsWith("--executable=")) {
      executablePath = arg.slice("--executable=".length).trim() || null;
    } else if (arg.startsWith("--playwright=")) {
      playwrightModule = arg.slice("--playwright=".length).trim() || null;
    }
  }

  return { onlySlug, outDir, width, height, format, quality, executablePath, playwrightModule };
}

function findCachedChromium() {
  const roots = [
    path.join(os.homedir(), "AppData", "Local", "ms-playwright"),
    path.join(os.homedir(), ".cache", "ms-playwright"),
    path.join(os.homedir(), "Library", "Caches", "ms-playwright"),
  ];
  const candidates = [
    ["chrome-win64", "chrome.exe"],
    ["chrome-win", "chrome.exe"],
    ["chrome-linux", "chrome"],
    ["chrome-linux64", "chrome"],
    ["chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"],
    ["chrome-mac-arm64", "Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"],
  ];

  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    const dirs = fs
      .readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^chromium-\d+/.test(d.name))
      .map((d) => d.name)
      .sort()
      .reverse();
    for (const dir of dirs) {
      for (const rel of candidates) {
        const full = path.join(root, dir, ...rel);
        if (fs.existsSync(full)) return full;
      }
    }
  }
  return undefined;
}

async function loadPlaywright(explicitPath) {
  const attempts = explicitPath
    ? [pathToFileURL(path.resolve(explicitPath)).href]
    : ["playwright", "playwright-core"];

  for (const id of attempts) {
    try {
      return await import(id);
    } catch {
      // try next candidate
    }
  }
  return null;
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
  const { onlySlug, outDir, width, height, format, quality, executablePath, playwrightModule } =
    parseArgs(process.argv.slice(2));

  const playwright = await loadPlaywright(playwrightModule);
  if (!playwright) {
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

  const resolvedExe = executablePath || findCachedChromium();
  const launchOpts = { headless: true };
  if (resolvedExe) launchOpts.executablePath = resolvedExe;

  const browser = await playwright.chromium.launch(launchOpts);
  try {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    let totalBytes = 0;
    for (const { slug, previewPath } of targets) {
      const url = pathToFileURL(previewPath).href;
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
      await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
      await page
        .evaluate(() => Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2000))]))
        .catch(() => {});
      await page.waitForTimeout(250);

      const outFile = path.join(outDir, `${slug}.${format}`);
      if (format === "jpg") {
        await page.screenshot({ path: outFile, type: "jpeg", quality, fullPage: false });
      } else {
        await page.screenshot({ path: outFile, type: "png", fullPage: false });
      }
      const bytes = fs.statSync(outFile).size;
      totalBytes += bytes;
      console.log(`Captured ${path.relative(process.cwd(), outFile)} (${width}x${height}, ${Math.round(bytes / 1024)} KB)`);
    }
    console.log(`Total: ${targets.length} preview(s), ${Math.round(totalBytes / 1024)} KB`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(`Preview capture failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
