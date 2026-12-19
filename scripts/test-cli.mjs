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

// Run installer route tests (sh, ps, node + security fuzzing) as part of `pnpm run test:cli`
await import("./test-installer.mjs");
