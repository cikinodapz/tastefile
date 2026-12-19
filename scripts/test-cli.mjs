#!/usr/bin/env node
/**
 * Automated fixture tests for Tastefile CLI (scripts/tastefile.mjs).
 * Runs in isolated temporary directories using local offline designs.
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

test("detects Next.js + Tailwind v4 and writes @theme CSS inside src/app/", () => {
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
    assert.match(css, /@theme\s*\{/);
  });
});

test("detects Vue + Tailwind v3 and writes tailwind theme JS without @theme", () => {
  withTempDir((dir) => {
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { vue: "^3.5.0", tailwindcss: "^3.4.0" } }),
      "utf8"
    );

    const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const themePath = path.join(dir, "fulcrum-growth-tailwind.theme.js");
    assert.ok(fs.existsSync(themePath));
    const themeJs = fs.readFileSync(themePath, "utf8");
    assert.doesNotMatch(themeJs, /@theme/);
    assert.match(themeJs, /module\.exports\s*=/);

    const designMd = fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8");
    assert.match(designMd, /Existing Codebase Integration Rules/);
  });
});

test("detects Flutter project and keeps src/ clean while writing JSON tokens", () => {
  withTempDir((dir) => {
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(path.join(dir, "pubspec.yaml"), "name: sample_app\n", "utf8");

    const res = runCli(dir, ["add", "fulcrum-growth", "-y"]);
    assert.equal(res.status, 0, res.stderr);

    const jsonPath = path.join(dir, "fulcrum-growth-tokens.json");
    assert.ok(fs.existsSync(jsonPath));
    const parsed = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    assert.equal(parsed.slug, "fulcrum-growth");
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
  });
});

test("supports --dry-run without writing any files and respects --tokens-out / --no-css", () => {
  withTempDir((dir) => {
    const dry = runCli(dir, ["add", "fulcrum-growth", "--dry-run"]);
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal(fs.readdirSync(dir).length, 0);

    const noCss = runCli(dir, ["add", "fulcrum-growth", "--no-css", "-y"]);
    assert.equal(noCss.status, 0, noCss.stderr);
    assert.ok(fs.existsSync(path.join(dir, "AGENTS.md")));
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
      assert.doesNotMatch(css, /@theme\s*\{/, "Must NOT emit @theme without tailwindcss");
      assert.match(css, /:root\s*\{/);
    });
  }
});

test("F-06: Vue/Nuxt and SvelteKit with Tailwind v4 allow tailwind-v4 (@theme)", () => {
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
      assert.match(css, /@theme\s*\{/);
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

test("F-06: offline JSON token schema and gamma-corrected luminance match online compiler API", async () => {
  const { tsImport } = await import("tsx/esm/api");
  const { compileTokenFile } = await tsImport("../src/lib/compiler/index.ts", import.meta.url);
  const { getDesignBySlug } = await tsImport("../src/lib/registry/index.ts", import.meta.url);
  const { DEFAULT_REMIX_STATE } = await tsImport("../src/lib/remix.ts", import.meta.url);

  const design = getDesignBySlug("fulcrum-growth");
  assert.ok(design);

  // Use a mid-tone accent (#c72a1d) where linear luminance (~0.25) vs gamma-corrected contrast behaves consistently
  const testAccent = "#a855f7";
  const onlineOut = compileTokenFile(
    design,
    "mobile-native",
    { ...DEFAULT_REMIX_STATE, accentHex: testAccent },
    "json"
  );
  const onlineJson = JSON.parse(onlineOut.content);

  withTempDir((dir) => {
    const res = runCli(dir, [
      "add",
      "fulcrum-growth",
      "--tokens",
      "json",
      "--accent",
      testAccent,
      "-y",
    ]);
    assert.equal(res.status, 0, res.stderr);

    const offlineJson = JSON.parse(
      fs.readFileSync(path.join(dir, "fulcrum-growth-tokens.json"), "utf8")
    );
    assert.deepEqual(
      offlineJson,
      onlineJson,
      "Offline CLI JSON token output must match online compiler API schema and values"
    );
  });
});

// Run installer route tests (sh, ps, node + security fuzzing) as part of `pnpm run test:cli`
await import("./test-installer.mjs");
