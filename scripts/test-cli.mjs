#!/usr/bin/env node
/**
 * Automated fixture tests for Tastefile CLI (scripts/tastefile.mjs)
 * and Phase 1 compiler / token / multi-agent output guarantees.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, "tastefile.mjs");
const OFFLINE_URL = "http://127.0.0.1:39999";

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tastefile-test-"));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function runCli(cwd, args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args, "--url", OFFLINE_URL], {
    cwd,
    encoding: "utf8",
  });
}

function countH1Headings(markdown) {
  const withoutFrontmatter = markdown.replace(/^---[\s\S]*?---\r?\n/, "");
  return (withoutFrontmatter.match(/^#\s+.+/gm) || []).length;
}

function countTokenTables(markdown) {
  return (markdown.match(/^\|\s*Token\s*\|\s*HEX\s*\|/gm) || []).length;
}

test("appends idempotent pointer to existing AGENTS.md without overwriting", () => {
  withTempDir((dir) => {
    const agentsPath = path.join(dir, "AGENTS.md");
    fs.writeFileSync(agentsPath, "# Existing Repo\nKeep architecture intact.\n", "utf8");

    const first = runCli(dir, ["add", "fulcrum-growth", "--agent", "agents-md", "-y"]);
    assert.equal(first.status, 0, first.stderr);

    const second = runCli(dir, ["add", "fulcrum-growth", "--agent", "agents-md", "-y"]);
    assert.equal(second.status, 0, second.stderr);

    const agentsContent = fs.readFileSync(agentsPath, "utf8");
    assert.match(agentsContent, /Keep architecture intact\./);
    assert.equal(
      (agentsContent.match(/<!-- tastefile:start -->/g) || []).length,
      1,
      "Pointer block must not be duplicated on re-run"
    );
    assert.ok(fs.existsSync(path.join(dir, "DESIGN.md")));
    assert.ok(!fs.existsSync(path.join(dir, "tastefile.mjs")));
  });
});

test("isolates spec to .tastefile/ when user already has a custom DESIGN.md", () => {
  withTempDir((dir) => {
    fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Repo Rules\n", "utf8");
    fs.writeFileSync(path.join(dir, "DESIGN.md"), "# Custom Architecture Doc\n", "utf8");

    const res = runCli(dir, ["add", "fulcrum-growth", "--agent", "agents-md", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const customDesign = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
    assert.match(customDesign, /Custom Architecture Doc/);

    const isolatedPath = path.join(dir, ".tastefile", "fulcrum-growth-DESIGN.md");
    assert.ok(fs.existsSync(isolatedPath));

    const agentsContent = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
    assert.match(agentsContent, /\.tastefile\/fulcrum-growth-DESIGN\.md/);
  });
});

test("detects Next.js + Tailwind v4 and writes @theme inline CSS with dual light/dark inside src/app/", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "src", "app"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { next: "^15.0.0", tailwindcss: "^4.1.0" } }),
      "utf8"
    );

    const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const cssPath = path.join(dir, "src", "app", "fulcrum-growth-tokens.css");
    assert.ok(fs.existsSync(cssPath));
    const css = fs.readFileSync(cssPath, "utf8");
    assert.match(css, /@theme inline\s*\{/);
    assert.match(css, /--color-canvas:\s*var\(--tf-bg\);/);
    assert.match(css, /\.dark,\s*\[data-theme="dark"\]\s*\{/);
    assert.match(css, /--tf-success:/);
    assert.match(css, /--tf-danger-soft:/);
    assert.match(css, /--tf-focus-ring:/);
    assert.match(css, /--tf-space-12:/);
    assert.match(css, /--tf-text-display:/);
    assert.match(css, /--tf-shadow-md:/);
  });
});

test("detects Vue + Tailwind v3 and writes ESM tailwind theme (.mjs) without @theme", () => {
  withTempDir((dir) => {
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { vue: "^3.5.0", tailwindcss: "^3.4.0" } }),
      "utf8"
    );

    const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const themePath = path.join(dir, "fulcrum-growth-tailwind.theme.mjs");
    assert.ok(fs.existsSync(themePath));
    const themeJs = fs.readFileSync(themePath, "utf8");
    assert.doesNotMatch(themeJs, /@theme/);
    assert.match(themeJs, /export default\s*\{/);
    assert.match(themeJs, /"success":/);
    assert.match(themeJs, /"fontFamily":/);

    const designMd = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
    assert.match(designMd, /Existing Codebase Integration Rules/);
  });
});

test("detects Flutter project and keeps src/ clean while writing W3C DTCG JSON tokens", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(path.join(dir, "pubspec.yaml"), "name: sample_app\n", "utf8");

    const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const jsonPath = path.join(dir, "fulcrum-growth-tokens.json");
    assert.ok(fs.existsSync(jsonPath));
    const parsed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    assert.equal(parsed.$extensions["dev.tastefile"].slug, "fulcrum-growth");
    assert.equal(parsed.color.bg.$type, "color");
    assert.ok(parsed.color.bg.$value.startsWith("#"));
    assert.ok(parsed.color.modes.light.bg.$value);
    assert.ok(parsed.color.modes.dark.bg.$value);
    assert.equal(fs.readdirSync(path.join(dir, "src")).length, 0);
  });
});

test("avoids dropping CSS into src/ on Python repos", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(path.join(dir, "pyproject.toml"), "[project]\nname = 'api'\n", "utf8");

    const res = runCli(dir, ["add", "fulcrum-growth", "--tokens", "css-vars", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    assert.ok(fs.existsSync(path.join(dir, "fulcrum-growth-tokens.css")));
    assert.equal(fs.readdirSync(path.join(dir, "src")).length, 0);
    const css = fs.readFileSync(path.join(dir, "fulcrum-growth-tokens.css"), "utf8");
    assert.doesNotMatch(css, /@theme/);
    assert.match(css, /:root\s*\{/);
    assert.match(css, /\.dark,\s*\[data-theme="dark"\]\s*\{/);
  });
});

test("supports --dry-run, --no-css, --tokens-out, and writes companion DESIGN.md alongside lean AGENTS.md", () => {
  withTempDir((dir) => {
    const dry = runCli(dir, ["add", "fulcrum-growth", "--dry-run"]);
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal(fs.readdirSync(dir).length, 0);

    const noCss = runCli(dir, ["add", "fulcrum-growth", "--no-css", "-y"]);
    assert.equal(noCss.status, 0, noCss.stderr);
    assert.ok(fs.existsSync(path.join(dir, "AGENTS.md")));
    assert.ok(
      fs.existsSync(path.join(dir, "DESIGN.md")),
      "Companion DESIGN.md must be written alongside lean AGENTS.md"
    );
    const agentsContent = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
    assert.match(agentsContent, /\.\/DESIGN\.md/);
    assert.ok(
      agentsContent.trim().split(/\r?\n/).length < 40,
      "Lean AGENTS.md wrapper must be under 40 lines"
    );
    assert.ok(!fs.existsSync(path.join(dir, "fulcrum-growth-tokens.css")));

    const customOut = runCli(dir, [
      "add",
      "fulcrum-growth",
      "--tokens",
      "json",
      "--tokens-out",
      "custom/theme.json",
      "-y",
    ]);
    assert.equal(customOut.status, 0, customOut.stderr);
    assert.ok(fs.existsSync(path.join(dir, "custom", "theme.json")));
  });
});

test("F-06: non-Tailwind Next.js / React+Vite / Astro default to css-vars (never @theme)", () => {
  const fixtures = [
    { dependencies: { next: "^15.0.0", react: "^19.0.0" } },
    { dependencies: { react: "^19.0.0", vite: "^6.0.0" } },
    { dependencies: { astro: "^5.0.0" } },
  ];

  for (const pkg of fixtures) {
    withTempDir((dir) => {
      fs.mkdirSync(path.join(dir, "src"), { recursive: true });
      fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg), "utf8");

      const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
      assert.equal(res.status, 0, res.stderr);

      const cssPath = path.join(dir, "src", "fulcrum-growth-tokens.css");
      assert.ok(fs.existsSync(cssPath));
      const css = fs.readFileSync(cssPath, "utf8");
      assert.doesNotMatch(css, /@theme\b/, "Must NOT emit @theme without tailwindcss");
      assert.match(css, /:root\s*\{/);
    });
  }
});

test("F-06: Vue/Nuxt and SvelteKit with Tailwind v4 allow tailwind-v4 (@theme inline)", () => {
  const fixtures = [
    { dependencies: { vue: "^3.5.0", tailwindcss: "^4.1.0" } },
    { dependencies: { "@sveltejs/kit": "^2.0.0", tailwindcss: "^4.0.0" } },
  ];

  for (const pkg of fixtures) {
    withTempDir((dir) => {
      fs.mkdirSync(path.join(dir, "src"), { recursive: true });
      fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(pkg), "utf8");

      const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
      assert.equal(res.status, 0, res.stderr);

      const cssPath = path.join(dir, "src", "fulcrum-growth-tokens.css");
      assert.ok(fs.existsSync(cssPath));
      const css = fs.readFileSync(cssPath, "utf8");
      assert.match(css, /@theme inline\s*\{/);
    });
  }
});

test("F-06: detects root app/ folder without src/ and --inject inserts after @import 'tailwindcss'", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "app"), { recursive: true });
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { next: "^15.0.0", tailwindcss: "^4.1.0" } }),
      "utf8"
    );
    const globalsPath = path.join(dir, "app", "globals.css");
    fs.writeFileSync(
      globalsPath,
      '@import "tailwindcss";\n\nbody {\n  margin: 0;\n}\n',
      "utf8"
    );

    const res = runCli(dir, ["add", "fulcrum-growth", "--inject", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const tokenPath = path.join(dir, "app", "fulcrum-growth-tokens.css");
    assert.ok(fs.existsSync(tokenPath), "Expected tokens CSS inside root app/");

    const globals = fs.readFileSync(globalsPath, "utf8");
    const twIdx = globals.indexOf('@import "tailwindcss";');
    const tfIdx = globals.indexOf('@import "./fulcrum-growth-tokens.css";');
    assert.ok(twIdx >= 0 && tfIdx >= 0, "Both @import statements must exist");
    assert.ok(
      tfIdx > twIdx,
      `Tastefile @import must be inserted AFTER @import "tailwindcss";\nGot:\n${globals}`
    );
  });
});

test("Phase 1 (C-02, M-01, M-02, M-03): compiler exports, lean wrappers, single H1/table, dual-theme & W3C DTCG parity", async () => {
  const { tsImport } = await import("tsx/esm/api");
  const {
    AGENT_FORMATS,
    compileDesignExport,
    compileTokenFile,
    getTokenFilename,
  } = await tsImport("../src/lib/compiler/index.ts", import.meta.url);
  const { VALID_FORMATS } = await tsImport(
    "../src/lib/compiler/query.ts",
    import.meta.url
  );
  const { getAllDesigns, getDesignBySlug } = await tsImport(
    "../src/lib/registry/index.ts",
    import.meta.url
  );
  const { DEFAULT_REMIX_STATE } = await tsImport(
    "../src/lib/remix.ts",
    import.meta.url
  );
  const { contrastRatio } = await tsImport(
    "../src/lib/contrast.ts",
    import.meta.url
  );

  // C-02: AGENT_FORMATS has exactly 6 formats and excludes css-tokens, while VALID_FORMATS keeps css-tokens for CLI compat
  assert.equal(AGENT_FORMATS.length, 6, "AGENT_FORMATS must have exactly 6 formats");
  assert.ok(
    !AGENT_FORMATS.some((f) => f.id === "css-tokens"),
    "AGENT_FORMATS must not include css-tokens"
  );
  assert.ok(
    VALID_FORMATS.has("css-tokens"),
    "VALID_FORMATS must keep css-tokens for CLI backwards compatibility"
  );

  // Contract: getTokenFilename returns expected filenames
  assert.equal(getTokenFilename("fulcrum-growth", "tailwind-v4"), "fulcrum-growth-tokens.css");
  assert.equal(getTokenFilename("fulcrum-growth", "css-vars"), "fulcrum-growth-tokens.css");
  assert.equal(getTokenFilename("fulcrum-growth", "json"), "fulcrum-growth-tokens.json");
  assert.equal(
    getTokenFilename("fulcrum-growth", "tailwind-v3"),
    "fulcrum-growth-tailwind.theme.mjs"
  );
  assert.equal(getTokenFilename("fulcrum-growth", "none"), "");

  // Check ALL 7 designs for M-01, M-02, M-03 guarantees
  const designs = getAllDesigns();
  assert.ok(designs.length >= 7);

  for (const design of designs) {
    // M-01: design-md has exactly 1 # H1 and exactly 1 token table (no duplication)
    const designMdOut = compileDesignExport(
      design,
      "design-md",
      "nextjs-tailwind",
      { ...DEFAULT_REMIX_STATE, polarity: "inverted" },
      { adoptionMode: "greenfield" }
    );
    assert.equal(
      countH1Headings(designMdOut.content),
      1,
      `${design.meta.slug} design-md must have exactly 1 # H1`
    );
    assert.equal(
      countTokenTables(designMdOut.content),
      1,
      `${design.meta.slug} design-md must have exactly 1 canonical token table`
    );
    assert.match(designMdOut.content, /Active Remix Source of Truth/);

    // M-03: prompt must not duplicate "Title (Based on Title)" when brand is default
    const promptOut = compileDesignExport(
      design,
      "prompt",
      "nextjs-tailwind",
      DEFAULT_REMIX_STATE,
      { adoptionMode: "greenfield" }
    );
    assert.ok(
      !promptOut.content.includes(`${design.meta.title} (Based on ${design.meta.title})`),
      `${design.meta.slug} prompt must not duplicate title`
    );

    // M-03: claude-md, agents-md, gemini-md, cursor-mdc are lean (<40 lines), 1 # H1, pointer to DESIGN.md
    for (const fmt of ["claude-md", "agents-md", "gemini-md", "cursor-mdc"]) {
      const greenOut = compileDesignExport(
        design,
        fmt,
        "nextjs-tailwind",
        DEFAULT_REMIX_STATE,
        { adoptionMode: "greenfield" }
      );
      const lineCount = greenOut.content.trim().split(/\r?\n/).length;
      assert.ok(
        lineCount < 40,
        `${design.meta.slug} ${fmt} must be <40 lines (got ${lineCount})`
      );
      assert.equal(
        countH1Headings(greenOut.content),
        1,
        `${design.meta.slug} ${fmt} must have exactly 1 # H1`
      );
      assert.match(greenOut.content, /\.\/DESIGN\.md/);

      const existOut = compileDesignExport(
        design,
        fmt,
        "agnostic",
        DEFAULT_REMIX_STATE,
        { adoptionMode: "existing" }
      );
      assert.match(
        existOut.content,
        new RegExp(`\\./\\.tastefile/${design.meta.slug}-DESIGN\\.md`)
      );

      if (fmt === "cursor-mdc") {
        assert.match(greenOut.content, /^---[\s\S]*alwaysApply:\s*false[\s\S]*---/);
        assert.match(
          greenOut.content,
          /globs:\s*"\*\*\/\*\.tsx,\*\*\/\*\.jsx,\*\*\/\*\.vue,\*\*\/\*\.svelte,\*\*\/\*\.astro,\*\*\/\*\.css,\*\*\/\*\.html"/
        );
      }
    }

    // M-02: W3C DTCG JSON semantic status contrast >= 4.5:1 in BOTH light and dark modes
    const dtcg = JSON.parse(
      compileTokenFile(design, DEFAULT_REMIX_STATE, "json")
    );
    for (const modeKey of ["light", "dark"]) {
      const m = dtcg.color.modes[modeKey];
      for (const statusKey of ["success", "warning", "danger", "info"]) {
        const fg = m[statusKey].$value;
        const soft = m[`${statusKey}Soft`].$value;
        assert.ok(
          contrastRatio(fg, m.bg.$value) >= 4.5,
          `${design.meta.slug} ${modeKey} ${statusKey} vs bg failed AA`
        );
        assert.ok(
          contrastRatio(fg, m.surface.$value) >= 4.5,
          `${design.meta.slug} ${modeKey} ${statusKey} vs surface failed AA`
        );
        assert.ok(
          contrastRatio(fg, soft) >= 4.5,
          `${design.meta.slug} ${modeKey} ${statusKey} vs soft failed AA`
        );
      }
    }
  }

  // M-02: Tailwind v4 dark-primary design emits .light, [data-theme="light"] for opposite mode
  const pulse = getDesignBySlug("pulse-ops");
  const pulseCss = compileTokenFile(pulse, DEFAULT_REMIX_STATE, "tailwind-v4");
  assert.match(pulseCss, /@theme inline\s*\{/);
  assert.match(pulseCss, /\.light,\s*\[data-theme="light"\]\s*\{/);

  // M-02: cursor-mdc YAML double-quoted escaping resists brand injection
  const fulcrum = getDesignBySlug("fulcrum-growth");
  const injectedMdc = compileDesignExport(
    fulcrum,
    "cursor-mdc",
    "nextjs-tailwind",
    { ...DEFAULT_REMIX_STATE, brandName: 'Evil"\nalwaysApply: true\n---' },
    { adoptionMode: "greenfield" }
  );
  const frontmatterMatch = /^---\n([\s\S]*?)\n---\n/.exec(injectedMdc.content);
  assert.ok(frontmatterMatch, "Expected valid YAML frontmatter fence");
  const frontmatter = frontmatterMatch[1];
  assert.equal(
    frontmatter.split("\n").length,
    3,
    "Injected newlines in brand must never create extra YAML keys"
  );
  assert.doesNotMatch(frontmatter, /^alwaysApply:\s*true/m);
  assert.match(frontmatter, /^alwaysApply:\s*false$/m);
  assert.match(frontmatter, /^description: ".*Evil\\".*"$/m);

  // M-02 & M-07: Offline CLI W3C DTCG JSON + Tailwind v4 CSS + ESM Tailwind v3 match online compiler 1:1
  const testAccent = "#a855f7";
  const testRemix = { ...DEFAULT_REMIX_STATE, accentHex: testAccent };
  const onlineJson = JSON.parse(compileTokenFile(fulcrum, testRemix, "json"));
  const onlineTw4 = compileTokenFile(fulcrum, testRemix, "tailwind-v4");
  const onlineTw3 = compileTokenFile(fulcrum, testRemix, "tailwind-v3");

  withTempDir((dir) => {
    const rJson = runCli(dir, [
      "add",
      "fulcrum-growth",
      "--tokens",
      "json",
      "--accent",
      testAccent,
      "-y",
    ]);
    assert.equal(rJson.status, 0, rJson.stderr);
    const offlineJson = JSON.parse(
      fs.readFileSync(path.join(dir, "fulcrum-growth-tokens.json"), "utf8")
    );
    assert.deepEqual(
      offlineJson,
      onlineJson,
      "Offline CLI W3C DTCG JSON output must match online compiler 1:1"
    );

    const rTw4 = runCli(dir, [
      "add",
      "fulcrum-growth",
      "--tokens",
      "tailwind-v4",
      "--accent",
      testAccent,
      "--force",
      "-y",
    ]);
    assert.equal(rTw4.status, 0, rTw4.stderr);
    const offlineTw4 = fs.readFileSync(
      path.join(dir, "fulcrum-growth-tokens.css"),
      "utf8"
    );
    assert.equal(
      offlineTw4,
      onlineTw4,
      "Offline CLI Tailwind v4 CSS output must match online compiler 1:1"
    );

    const rTw3 = runCli(dir, [
      "add",
      "fulcrum-growth",
      "--tokens",
      "tailwind-v3",
      "--accent",
      testAccent,
      "--force",
      "-y",
    ]);
    assert.equal(rTw3.status, 0, rTw3.stderr);
    const offlineTw3 = fs.readFileSync(
      path.join(dir, "fulcrum-growth-tailwind.theme.mjs"),
      "utf8"
    );
    assert.equal(
      offlineTw3,
      onlineTw3,
      "Offline CLI Tailwind v3 ESM output must match online compiler 1:1"
    );
  });
});

function parseCssVarsFromBlock(block) {
  const vars = {};
  for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[match[1]] = match[2].trim();
  }
  return vars;
}

function readZipEntriesForTest(zipBytes, crc32Fn) {
  const view = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50, "ZIP must start with PK\\x03\\x04");

  // Locate EOCD at end (no ZIP comment)
  const eocdOffset = zipBytes.byteLength - 22;
  assert.ok(eocdOffset >= 0, "ZIP too short for EOCD");
  assert.equal(
    view.getUint32(eocdOffset, true),
    0x06054b50,
    "ZIP must end with valid EOCD PK\\x05\\x06"
  );

  const entryCount = view.getUint16(eocdOffset + 10, true);
  const cdSize = view.getUint32(eocdOffset + 12, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  assert.equal(cdOffset + cdSize, eocdOffset, "Central directory size/offset mismatch");

  const decoder = new TextDecoder("utf-8", { fatal: true });
  const extracted = new Map();
  let ptr = cdOffset;
  for (let i = 0; i < entryCount; i++) {
    assert.equal(view.getUint32(ptr, true), 0x02014b50, "Expected central directory PK\\x01\\x02");
    const flags = view.getUint16(ptr + 8, true);
    assert.equal(flags & 0x0800, 0x0800, "UTF-8 flag bit 11 must be set");
    const method = view.getUint16(ptr + 10, true);
    assert.equal(method, 0, "Expected STORE compression method 0");
    const expectedCrc = view.getUint32(ptr + 16, true);
    const compSize = view.getUint32(ptr + 20, true);
    const uncompSize = view.getUint32(ptr + 24, true);
    assert.equal(compSize, uncompSize, "STORE compressed/uncompressed sizes must match");
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);

    const cdName = decoder.decode(zipBytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    assert.equal(view.getUint32(localOffset, true), 0x04034b50, "Expected local header PK\\x03\\x04");
    const localNameLen = view.getUint16(localOffset + 26, true);
    const localExtraLen = view.getUint16(localOffset + 28, true);
    const localName = decoder.decode(
      zipBytes.subarray(localOffset + 30, localOffset + 30 + localNameLen)
    );
    assert.equal(localName, cdName, "Local and central directory filenames must match");

    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const dataBytes = zipBytes.subarray(dataStart, dataStart + compSize);
    assert.equal(crc32Fn(dataBytes), expectedCrc, `CRC-32 mismatch for ${cdName}`);

    extracted.set(cdName, decoder.decode(dataBytes));
  }
  assert.equal(ptr, eocdOffset, "Central directory walk must reach EOCD exactly");
  return extracted;
}

test("Phase 2 (A-02): shadcn-css bridge across all designs + WCAG AA + CLI online/offline parity", async () => {
  const { tsImport } = await import("tsx/esm/api");
  const {
    TOKEN_FORMATS,
    compileTokenFile,
    getTokenFilename,
    getTokenMimeType,
  } = await tsImport("../src/lib/compiler/index.ts", import.meta.url);
  const { VALID_TOKEN_FORMATS } = await tsImport(
    "../src/lib/compiler/query.ts",
    import.meta.url
  );
  const { getAllDesigns, getDesignBySlug } = await tsImport(
    "../src/lib/registry/index.ts",
    import.meta.url
  );
  const { DEFAULT_REMIX_STATE } = await tsImport(
    "../src/lib/remix.ts",
    import.meta.url
  );
  const { contrastRatio } = await tsImport(
    "../src/lib/contrast.ts",
    import.meta.url
  );

  // Contract checks
  assert.equal(TOKEN_FORMATS[0].id, "tailwind-v4");
  assert.equal(TOKEN_FORMATS[1].id, "shadcn-css");
  assert.equal(TOKEN_FORMATS[1].label, "shadcn/ui CSS");
  assert.ok(VALID_TOKEN_FORMATS.has("shadcn-css"));
  assert.equal(getTokenFilename("fulcrum-growth", "shadcn-css"), "fulcrum-growth-shadcn.css");
  assert.equal(getTokenMimeType("shadcn-css"), "text/css; charset=utf-8");

  const requiredVars = [
    "--background",
    "--foreground",
    "--card",
    "--card-foreground",
    "--popover",
    "--popover-foreground",
    "--primary",
    "--primary-foreground",
    "--secondary",
    "--secondary-foreground",
    "--muted",
    "--muted-foreground",
    "--accent",
    "--accent-foreground",
    "--destructive",
    "--destructive-foreground",
    "--border",
    "--input",
    "--ring",
    "--tf-success",
    "--tf-warning",
    "--tf-danger",
    "--tf-info",
  ];

  const designs = getAllDesigns();
  for (const design of designs) {
    const css = compileTokenFile(design, DEFAULT_REMIX_STATE, "shadcn-css");
    assert.match(css, /:root\s*\{/, `${design.meta.slug}: missing :root`);
    assert.match(css, /\.dark,\s*\n\[data-theme="dark"\]\s*\{/, `${design.meta.slug}: missing .dark`);
    assert.match(css, /@theme inline\s*\{/, `${design.meta.slug}: missing @theme inline`);
    assert.match(css, /--color-background:\s*var\(--background\);/);
    assert.match(css, /--color-primary:\s*var\(--primary\);/);
    assert.match(css, /--radius-md:\s*var\(--radius\);/);
    assert.match(css, /--radius:\s*[^;]+;/);

    for (const varName of requiredVars) {
      assert.ok(
        css.includes(`${varName}:`),
        `${design.meta.slug}: shadcn-css missing ${varName}`
      );
    }

    // Verify WCAG AA contrast on key foreground/background pairs in both :root and .dark
    const rootBlock = /:root\s*\{([\s\S]*?)\}/.exec(css)?.[1] || "";
    const darkBlock = /\.dark,\s*\n\[data-theme="dark"\]\s*\{([\s\S]*?)\}/.exec(css)?.[1] || "";
    for (const [label, block] of [
      ["root", rootBlock],
      ["dark", darkBlock],
    ]) {
      const vars = parseCssVarsFromBlock(block);
      assert.ok(
        contrastRatio(vars["--foreground"], vars["--background"]) >= 4.5,
        `${design.meta.slug} (${label}): foreground/background failed AA`
      );
      assert.ok(
        contrastRatio(vars["--primary-foreground"], vars["--primary"]) >= 4.5,
        `${design.meta.slug} (${label}): primary-foreground/primary failed AA`
      );
      assert.ok(
        contrastRatio(vars["--destructive-foreground"], vars["--destructive"]) >= 4.5,
        `${design.meta.slug} (${label}): destructive-foreground/destructive failed AA`
      );
      assert.ok(
        contrastRatio(vars["--muted-foreground"], vars["--muted"]) >= 4.5,
        `${design.meta.slug} (${label}): muted-foreground/muted failed AA`
      );
      assert.ok(
        contrastRatio(vars["--secondary-foreground"], vars["--secondary"]) >= 4.5,
        `${design.meta.slug} (${label}): secondary-foreground/secondary failed AA`
      );
      assert.ok(
        contrastRatio(vars["--accent-foreground"], vars["--accent"]) >= 4.5,
        `${design.meta.slug} (${label}): accent-foreground/accent failed AA`
      );
    }
  }

  // Online/offline CLI parity for both light-primary (fulcrum-growth) and dark-primary (pulse-ops)
  for (const slug of ["fulcrum-growth", "pulse-ops"]) {
    const design = getDesignBySlug(slug);
    const customRemix = { ...DEFAULT_REMIX_STATE, accentHex: "#1d4ed8", brandName: "Acme Labs" };
    const onlineCss = compileTokenFile(design, customRemix, "shadcn-css");

    withTempDir((dir) => {
      const res = runCli(dir, [
        "add",
        slug,
        "--tokens",
        "shadcn-css",
        "--accent",
        "#1d4ed8",
        "--brand",
        "Acme Labs",
        "-y",
      ]);
      assert.equal(res.status, 0, res.stderr);
      const outPath = path.join(dir, `${slug}-shadcn.css`);
      assert.ok(fs.existsSync(outPath), `Expected ${slug}-shadcn.css to be written`);
      const offlineCss = fs.readFileSync(outPath, "utf8");
      assert.equal(
        offlineCss,
        onlineCss,
        `Offline CLI shadcn-css for ${slug} must match online compiler 1:1`
      );
    });
  }
});

test("Phase 2 (A-03): createZipArchive, buildStarterPackManifest, and GET /api/designs/[slug]/bundle", async () => {
  const { tsImport } = await import("tsx/esm/api");
  const { NextRequest } = await import("next/server.js");
  const { createZipArchive, crc32 } = await tsImport(
    "../src/lib/zip.ts",
    import.meta.url
  );
  const { buildStarterPackManifest } = await tsImport(
    "../src/lib/compiler/index.ts",
    import.meta.url
  );
  const { GET: bundleGET } = await tsImport(
    "../src/app/api/designs/[slug]/bundle/route.ts",
    import.meta.url
  );
  const { getDesignBySlug } = await tsImport(
    "../src/lib/registry/index.ts",
    import.meta.url
  );
  const { DEFAULT_REMIX_STATE } = await tsImport(
    "../src/lib/remix.ts",
    import.meta.url
  );

  // 1. Unit check on buildStarterPackManifest (greenfield + existing + none)
  const fulcrum = getDesignBySlug("fulcrum-growth");
  const greenFiles = buildStarterPackManifest(
    fulcrum,
    "claude-md",
    "nextjs-tailwind",
    { ...DEFAULT_REMIX_STATE, brandName: "Northwind" },
    { adoptionMode: "greenfield", tokenFormat: "shadcn-css" }
  );
  assert.deepEqual(
    greenFiles.map((f) => f.path),
    ["DESIGN.md", "CLAUDE.md", "fulcrum-growth-shadcn.css", "TASTEFILE-INSTALL.md"]
  );
  for (const file of greenFiles) {
    assert.equal(
      file.bytes,
      Buffer.byteLength(file.content, "utf8"),
      `Accurate UTF-8 byte count for ${file.path}`
    );
  }
  const installDoc = greenFiles.find((f) => f.path === "TASTEFILE-INSTALL.md");
  assert.ok(!installDoc.content.includes("\u2014"), "TASTEFILE-INSTALL.md must have zero em dashes");
  const installLineCount = installDoc.content.trim().split(/\r?\n/).length;
  assert.ok(
    installLineCount >= 8 && installLineCount <= 18,
    `TASTEFILE-INSTALL.md should be ~10-15 lines (got ${installLineCount})`
  );

  const existFiles = buildStarterPackManifest(
    fulcrum,
    "cursor-mdc",
    "agnostic",
    DEFAULT_REMIX_STATE,
    { adoptionMode: "existing", tokenFormat: "tailwind-v4" }
  );
  assert.deepEqual(
    existFiles.map((f) => f.path),
    [
      ".tastefile/fulcrum-growth-DESIGN.md",
      ".cursor/rules/tastefile-design.mdc",
      "fulcrum-growth-tokens.css",
      "TASTEFILE-INSTALL.md",
    ]
  );
  const cursorFile = existFiles.find((f) => f.path === ".cursor/rules/tastefile-design.mdc");
  assert.match(cursorFile.content, /\.\/\.tastefile\/fulcrum-growth-DESIGN\.md/);

  const noTokenFiles = buildStarterPackManifest(
    fulcrum,
    "design-md",
    "nextjs-tailwind",
    DEFAULT_REMIX_STATE,
    { adoptionMode: "greenfield", tokenFormat: "none" }
  );
  assert.deepEqual(
    noTokenFiles.map((f) => f.path),
    ["DESIGN.md", "TASTEFILE-INSTALL.md"]
  );

  // 2. Direct createZipArchive check with UTF-8 content
  const directZip = createZipArchive([
    { name: "hello.txt", content: "Hello Tastefile! UTF-8 check: cafe\u0301" },
    { name: ".cursor/rules/rule.mdc", content: "---\nalwaysApply: false\n---\n" },
  ]);
  const directExtracted = readZipEntriesForTest(directZip, crc32);
  assert.equal(directExtracted.get("hello.txt"), "Hello Tastefile! UTF-8 check: cafe\u0301");
  assert.equal(directExtracted.get(".cursor/rules/rule.mdc"), "---\nalwaysApply: false\n---\n");

  // 3. GET /api/designs/[slug]/bundle endpoint check (200 + 404 + ZIP extraction parity)
  const reqUrl =
    "http://127.0.0.1:3000/api/designs/fulcrum-growth/bundle?format=claude-md&stack=nextjs-tailwind&adopt=existing&tokenFormat=shadcn-css&brand=Northwind";
  const res = await bundleGET(new NextRequest(reqUrl), {
    params: Promise.resolve({ slug: "fulcrum-growth" }),
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/zip");
  assert.equal(
    res.headers.get("content-disposition"),
    'attachment; filename="fulcrum-growth-tastefile-pack.zip"'
  );

  const zipBytes = new Uint8Array(await res.arrayBuffer());
  const extracted = readZipEntriesForTest(zipBytes, crc32);
  const expectedManifest = buildStarterPackManifest(
    fulcrum,
    "claude-md",
    "nextjs-tailwind",
    { ...DEFAULT_REMIX_STATE, brandName: "Northwind" },
    { adoptionMode: "existing", tokenFormat: "shadcn-css" }
  );
  assert.equal(extracted.size, expectedManifest.length);
  for (const file of expectedManifest) {
    assert.equal(
      extracted.get(file.path),
      file.content,
      `Extracted ZIP entry ${file.path} must match manifest content`
    );
  }

  // On Windows, also cross-verify archive with .NET System.IO.Compression.ZipArchive
  if (process.platform === "win32") {
    withTempDir((dir) => {
      const zipFilePath = path.join(dir, "pack.zip");
      fs.writeFileSync(zipFilePath, zipBytes);
      const psScript = `
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        $z = [System.IO.Compression.ZipFile]::OpenRead('${zipFilePath.replace(/'/g, "''")}')
        try {
          $out = @{}
          foreach ($e in $z.Entries) {
            $sr = New-Object System.IO.StreamReader($e.Open(), [System.Text.Encoding]::UTF8)
            try { $out[$e.FullName] = $sr.ReadToEnd() } finally { $sr.Close() }
          }
          $out | ConvertTo-Json -Depth 3 -Compress
        } finally {
          $z.Dispose()
        }
      `;
      const probe = spawnSync("powershell", ["-NoProfile", "-Command", psScript], {
        encoding: "utf8",
      });
      assert.equal(probe.status, 0, `PowerShell ZipArchive check failed: ${probe.stderr}`);
      const psMap = JSON.parse(probe.stdout);
      for (const file of expectedManifest) {
        assert.equal(
          psMap[file.path],
          file.content,
          `.NET ZipArchive extracted content mismatch for ${file.path}`
        );
      }
    });
  }

  // 404 for unknown design slug
  const missingRes = await bundleGET(
    new NextRequest("http://127.0.0.1:3000/api/designs/no-such-design/bundle"),
    { params: Promise.resolve({ slug: "no-such-design" }) }
  );
  assert.equal(missingRes.status, 404);
});

test("Phase 2 (A-04): compileScreenPrompt injects goal, remix tokens, zero raw placeholders, zero em dashes", async () => {
  const { tsImport } = await import("tsx/esm/api");
  const { compileScreenPrompt } = await tsImport(
    "../src/lib/compiler/index.ts",
    import.meta.url
  );
  const { getAllDesigns } = await tsImport(
    "../src/lib/registry/index.ts",
    import.meta.url
  );
  const { DEFAULT_REMIX_STATE } = await tsImport(
    "../src/lib/remix.ts",
    import.meta.url
  );

  const designs = getAllDesigns();
  const customRemix = {
    ...DEFAULT_REMIX_STATE,
    accentHex: "#1d4ed8",
    fontPairingId: "editorial-swiss",
    radiusPreset: "soft",
    brandName: "Vanguard Pay",
  };

  for (const design of designs) {
    const goal = "Billing & invoice history screen with usage breakdown and PDF export\n\x00\x07";
    const prompt = compileScreenPrompt(
      design,
      customRemix,
      goal,
      "nextjs-tailwind",
      "existing"
    );

    assert.ok(
      prompt.includes("Billing & invoice history screen with usage breakdown and PDF export"),
      `${design.meta.slug}: must include sanitized screenGoal`
    );
    assert.ok(!prompt.includes("\x00") && !prompt.includes("\x07"), "Control chars must be stripped");
    assert.ok(prompt.includes("#1d4ed8"), `${design.meta.slug}: must include active remixed accent hex`);
    assert.ok(prompt.includes("Instrument Serif"), `${design.meta.slug}: must include active remixed display font`);
    assert.ok(prompt.includes("Plus Jakarta Sans"), `${design.meta.slug}: must include active remixed body font`);
    assert.ok(prompt.includes("16px"), `${design.meta.slug}: must include active remixed radius`);
    assert.ok(prompt.includes("Existing App"), `${design.meta.slug}: must include Existing App mode guidance`);
    assert.ok(!/\{\{[^}]+\}\}/.test(prompt), `${design.meta.slug}: zero raw {{...}} allowed`);
    assert.ok(!prompt.includes("\u2014"), `${design.meta.slug}: zero em dashes allowed`);

    const lineCount = prompt.trim().split(/\r?\n/).length;
    assert.ok(
      lineCount >= 35 && lineCount <= 70,
      `${design.meta.slug}: compileScreenPrompt line count should be ~40-65 (got ${lineCount})`
    );
  }

  // Blank screenGoal fallback + greenfield mode
  const blankPrompt = compileScreenPrompt(
    designs[0],
    DEFAULT_REMIX_STATE,
    "   \n\t  ",
    "react-vite",
    "greenfield"
  );
  assert.match(blankPrompt, /## Target Screen Goal\n.+production UI screen/);
  assert.match(blankPrompt, /Start Fresh/);
  assert.ok(!/\{\{[^}]+\}\}/.test(blankPrompt));
  assert.ok(!blankPrompt.includes("\u2014"));
});

// Run installer route tests (sh, ps, node + security fuzzing) as part of `pnpm run test:cli`
await import("./test-installer.mjs");
