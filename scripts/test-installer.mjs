#!/usr/bin/env node
/**
 * Automated security, syntax, and end-to-end execution tests for
 * src/app/i/[slug]/route.ts across sh, ps, and node runners.
 */

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { NextRequest } from "next/server.js";

const routeMod = await tsImport("../src/app/i/[slug]/route.ts", import.meta.url);
const compilerMod = await tsImport("../src/lib/compiler/index.ts", import.meta.url);
const registryMod = await tsImport("../src/lib/registry/index.ts", import.meta.url);
const queryMod = await tsImport("../src/lib/compiler/query.ts", import.meta.url);

const { GET } = routeMod;
const { compileDesignExport } = compilerMod;
const { getDesignBySlug } = registryMod;
const { parseCompileSearchParams, resolveValidSpecPath } = queryMod;

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tastefile-installer-test-"));
  const cleanup = () => fs.rmSync(dir, { recursive: true, force: true });
  try {
    const result = fn(dir);
    if (result && typeof result.then === "function") {
      return result.finally(cleanup);
    }
    cleanup();
    return result;
  } catch (err) {
    cleanup();
    throw err;
  }
}

function spawnAsync(bin, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      cwd: options.cwd,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (status) => resolve({ status, stdout, stderr }));
    if (options.input !== undefined) {
      child.stdin.write(options.input);
    }
    child.stdin.end();
  });
}

function findShellBinary() {
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Git\\bin\\sh.exe",
          "C:\\Program Files\\Git\\usr\\bin\\sh.exe",
          "sh",
        ]
      : ["/bin/sh", "sh"];
  for (const bin of candidates) {
    if (bin.includes("\\") || bin.startsWith("/")) {
      if (fs.existsSync(bin)) return bin;
    } else {
      const probe = spawnSync(bin, ["-c", "exit 0"], { encoding: "utf8" });
      if (probe.status === 0) return bin;
    }
  }
  return null;
}

function findPowerShellBinary() {
  if (process.platform !== "win32") return null;
  const probe = spawnSync("powershell", ["-NoProfile", "-Command", "exit 0"], {
    encoding: "utf8",
  });
  return probe.status === 0 ? "powershell" : null;
}

const SH_BIN = findShellBinary();
const PS_BIN = findPowerShellBinary();

async function invokeInstaller(slug, query = "", headers = {}) {
  const url = `http://127.0.0.1:3000/i/${encodeURIComponent(slug)}${query ? `?${query}` : ""}`;
  const req = new NextRequest(url, { headers });
  const res = await GET(req, { params: Promise.resolve({ slug }) });
  const body = await res.text();
  return { status: res.status, headers: res.headers, body };
}

function assertNoUtf8Bom(filePath) {
  const buf = fs.readFileSync(filePath);
  const hasBom =
    buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  assert.equal(hasBom, false, `File ${filePath} must NOT start with UTF-8 BOM`);
}

async function withStubServer(fn) {
  const requests = [];
  const server = http.createServer((req, res) => {
    const parsedUrl = new URL(req.url, "http://127.0.0.1");
    requests.push({
      pathname: parsedUrl.pathname,
      searchParams: Object.fromEntries(parsedUrl.searchParams.entries()),
    });

    const match = /^\/api\/designs\/([^/]+)\/raw$/.exec(parsedUrl.pathname);
    if (!match) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const design = getDesignBySlug(match[1]);
    if (!design) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Design not found");
      return;
    }

    const parsed = parseCompileSearchParams(
      parsedUrl.searchParams,
      design.meta.themeMode
    );
    const specPath = resolveValidSpecPath(
      parsedUrl.searchParams.get("specPath"),
      design.meta.slug
    );
    const compiled = compileDesignExport(
      design,
      parsed.format,
      parsed.stack,
      parsed.remix,
      {
        adoptionMode: parsed.adoptionMode,
        tokenFormat: parsed.tokenFormat,
        specPath,
      }
    );

    res.writeHead(200, { "Content-Type": compiled.mimeType });
    res.end(compiled.content);
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const origin = `http://127.0.0.1:${port}`;
  try {
    return await fn({ origin, requests });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("sh installer emits valid POSIX shell syntax (no ''' bug, grep -Eq, passes sh -n)", async () => {
  const { status, body } = await invokeInstaller("fulcrum-growth", "runner=sh");
  assert.equal(status, 200);
  assert.ok(!body.includes("'''"), "Must not contain broken triple single-quote escaping");
  assert.match(body, /grep -Eq '"react"\|"vite"'/);
  assert.match(body, /grep -Eq '"nuxt"\|"vue"'/);
  assert.match(body, /grep -Eq '"@sveltejs\/kit"\|"svelte"'/);
  assert.match(body, /grep -Eq '"react-native"\|"expo"'/);
  assert.match(body, /composer\.json/);
  assert.match(body, /Gemfile/);
  assert.match(body, /GEMINI\.md/);

  if (SH_BIN) {
    const check = spawnSync(SH_BIN, ["-n"], { input: body, encoding: "utf8" });
    assert.equal(check.status, 0, `sh -n syntax check failed:\n${check.stderr}`);
  }
});

test("security: 404 unknown slug never interpolates raw payload across sh, ps, node", async () => {
  const payloads = [
    "$(id)",
    "`whoami`",
    '";rm -rf /;"',
    "' ; calc ; '",
    "bad\n$(touch /tmp/pwn)",
  ];

  for (const slug of payloads) {
    for (const runner of ["sh", "ps", "node"]) {
      const { status, body } = await invokeInstaller(slug, `runner=${runner}`);
      assert.equal(status, 404, `Expected 404 for ${slug} (${runner})`);
      assert.ok(!body.includes("$(id)"), `Raw $(id) leaked in ${runner}`);
      assert.ok(!body.includes("whoami"), `Raw whoami leaked in ${runner}`);
      assert.ok(!body.includes("rm -rf"), `Raw rm -rf leaked in ${runner}`);
      assert.ok(!body.includes("calc"), `Raw calc leaked in ${runner}`);
      assert.ok(!body.includes("/tmp/pwn"), `Raw /tmp/pwn leaked in ${runner}`);
      if (runner === "sh" && SH_BIN) {
        const check = spawnSync(SH_BIN, ["-n"], { input: body, encoding: "utf8" });
        assert.equal(check.status, 0, `404 sh failed syntax check: ${check.stderr}`);
      }
      if (runner === "node") {
        assert.doesNotThrow(() => new Function(body));
      }
    }
  }
});

test("security: resolveOrigin rejects malicious x-forwarded-host / x-forwarded-proto and accepts valid hosts", async () => {
  const badHosts = [
    "evil.com$(id)",
    "evil.com;id",
    'evil.com" ; curl evil.com/x',
    "evil.com/path",
    "evil.com@good.com",
    "evil.com:99999",
    "evil.com:0",
    "evil.com, other.com",
  ];

  for (const host of badHosts) {
    for (const runner of ["sh", "ps", "node"]) {
      const { status, body } = await invokeInstaller(
        "fulcrum-growth",
        `runner=${runner}`,
        {
          "x-forwarded-host": host,
          "x-forwarded-proto": "javascript",
        }
      );
      assert.equal(status, 200);
      assert.ok(!body.includes("evil.com"), `Malicious host ${host} leaked into ${runner}`);
      assert.ok(!body.includes("javascript://"), `Invalid proto leaked into ${runner}`);
      assert.match(
        body,
        /http:\/\/(localhost|127\.0\.0\.1):3000/,
        `Expected safe fallback origin in ${runner}`
      );
    }
  }

  const valid = await invokeInstaller("fulcrum-growth", "runner=sh", {
    "x-forwarded-host": "preview.tastefile.dev:8443",
    "x-forwarded-proto": "https",
  });
  assert.equal(valid.status, 200);
  assert.ok(valid.body.includes("ORIGIN='https://preview.tastefile.dev:8443'"));
});

test("security: query param fuzzing blocks command injection across sh, ps, node", async () => {
  const qs = new URLSearchParams({
    a: "$(id);echo pwn",
    s: "nextjs-tailwind;rm -rf /",
    adopt: "$(whoami)",
    t: "';id;'",
    strategy: "$(calc)",
    font: "`id`",
    radius: "$(id)",
    mode: "dark;id",
    accent: "xyz$(id)",
    brand: "Acme $(id) `whoami` ; | & \" ' \n---\nalwaysApply: true " + "X".repeat(120),
  });

  for (const runner of ["sh", "ps", "node"]) {
    qs.set("runner", runner);
    const { status, body } = await invokeInstaller("fulcrum-growth", qs.toString());
    assert.equal(status, 200);

    for (const forbidden of [
      "$(id)",
      "$(whoami)",
      "$(calc)",
      "`whoami`",
      "`id`",
      "rm -rf",
      "xyz",
      "alwaysApply:",
    ]) {
      assert.ok(
        !body.includes(forbidden),
        `Forbidden payload ${forbidden} appeared in ${runner} script`
      );
    }

    if (runner === "sh" && SH_BIN) {
      const check = spawnSync(SH_BIN, ["-n"], { input: body, encoding: "utf8" });
      assert.equal(check.status, 0, `Fuzzed sh script failed sh -n: ${check.stderr}`);
    }
    if (runner === "node") {
      assert.doesNotThrow(() => new Function(body), "Fuzzed node script must be valid JS");
    }
    if (runner === "ps" && PS_BIN) {
      const parseCmd =
        "$code = [Console]::In.ReadToEnd(); $tokens = $null; $errors = $null; " +
        "[void][System.Management.Automation.Language.Parser]::ParseInput($code, [ref]$tokens, [ref]$errors); " +
        "if ($errors.Count -gt 0) { $errors | ForEach-Object { Write-Error $_.Message }; exit 1 }";
      const check = spawnSync(PS_BIN, ["-NoProfile", "-Command", parseCmd], {
        input: body,
        encoding: "utf8",
      });
      assert.equal(check.status, 0, `Fuzzed ps script failed PS AST parse: ${check.stderr}`);
    }
  }

  // Valid 3-char hex accent should normalize to 6-char hex in query suffix
  const validAccent = await invokeInstaller(
    "fulcrum-growth",
    "runner=node&accent=%23f0a&brand=North%20Star"
  );
  assert.equal(validAccent.status, 200);
  assert.ok(validAccent.body.includes("accent=%23ff00aa"));
  assert.ok(validAccent.body.includes("brand=North+Star"));
});

test("node installer: non-Tailwind React+Vite gets css-vars, app/ detection, and custom DESIGN.md protection", async () => {
  await withStubServer(async ({ origin, requests }) => {
    const hostHeader = new URL(origin).host;

    // 1. Non-Tailwind React+Vite -> must request css-vars (NOT tailwind-v4 / @theme)
    await withTempDir(async (dir) => {
      fs.mkdirSync(path.join(dir, "src"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ dependencies: { react: "^19.0.0", vite: "^6.0.0" } }),
        "utf8"
      );

      const { body } = await invokeInstaller("fulcrum-growth", "runner=node", {
        "x-forwarded-host": hostHeader,
        "x-forwarded-proto": "http",
      });
      const res = await spawnAsync(process.execPath, ["-e", body], {
        cwd: dir,
      });
      assert.equal(res.status, 0, res.stderr);

      const cssPath = path.join(dir, "src", "fulcrum-growth-tokens.css");
      assert.ok(fs.existsSync(cssPath), "Expected CSS tokens in src/");
      const css = fs.readFileSync(cssPath, "utf8");
      assert.doesNotMatch(css, /@theme\b/, "Non-Tailwind React+Vite must NOT emit @theme");
      assert.match(css, /:root\s*\{/);
      assert.ok(
        requests.some((r) => r.searchParams.tokenFormat === "css-vars"),
        "Expected tokenFormat=css-vars request"
      );
    });

    // 2. Next.js root app/ (without src/) + Tailwind v4 -> writes to app/ with @theme inline
    await withTempDir(async (dir) => {
      fs.mkdirSync(path.join(dir, "app"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ dependencies: { next: "^15.0.0", tailwindcss: "^4.1.0" } }),
        "utf8"
      );

      const { body } = await invokeInstaller("fulcrum-growth", "runner=node", {
        "x-forwarded-host": hostHeader,
        "x-forwarded-proto": "http",
      });
      const res = await spawnAsync(process.execPath, ["-e", body], {
        cwd: dir,
      });
      assert.equal(res.status, 0, res.stderr);

      const cssPath = path.join(dir, "app", "fulcrum-growth-tokens.css");
      assert.ok(fs.existsSync(cssPath), "Expected CSS tokens inside root app/");
      const css = fs.readFileSync(cssPath, "utf8");
      assert.match(css, /@theme inline\s*\{/);
      assert.match(css, /\.dark,\s*\[data-theme="dark"\]\s*\{/);
    });

    // 2b. Greenfield claude-md installer writes BOTH lean CLAUDE.md AND companion DESIGN.md
    await withTempDir(async (dir) => {
      const { body } = await invokeInstaller(
        "fulcrum-growth",
        "runner=node&a=claude-md",
        {
          "x-forwarded-host": hostHeader,
          "x-forwarded-proto": "http",
        }
      );
      const res = await spawnAsync(process.execPath, ["-e", body], {
        cwd: dir,
      });
      assert.equal(res.status, 0, res.stderr);

      const claudePath = path.join(dir, "CLAUDE.md");
      const designPath = path.join(dir, "DESIGN.md");
      assert.ok(fs.existsSync(claudePath), "Expected lean CLAUDE.md");
      assert.ok(fs.existsSync(designPath), "Expected companion DESIGN.md");
      const claudeText = fs.readFileSync(claudePath, "utf8");
      assert.ok(claudeText.trim().split(/\r?\n/).length < 40);
      assert.match(claudeText, /\.\/DESIGN\.md/);
    });

    // 3. Custom DESIGN.md + AGENTS.md protection & idempotent template switch
    await withTempDir(async (dir) => {
      fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Team Rules\n", "utf8");
      fs.writeFileSync(path.join(dir, "DESIGN.md"), "# Handcrafted User Design Doc\n", "utf8");

      const firstScript = (
        await invokeInstaller("fulcrum-growth", "runner=node", {
          "x-forwarded-host": hostHeader,
          "x-forwarded-proto": "http",
        })
      ).body;
      const r1 = await spawnAsync(process.execPath, ["-e", firstScript], {
        cwd: dir,
      });
      assert.equal(r1.status, 0, r1.stderr);

      assert.equal(
        fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8"),
        "# Handcrafted User Design Doc\n",
        "Custom DESIGN.md must never be overwritten"
      );
      assert.ok(fs.existsSync(path.join(dir, ".tastefile", "fulcrum-growth-DESIGN.md")));
      const agentsAfter1 = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
      assert.match(agentsAfter1, /\.tastefile\/fulcrum-growth-DESIGN\.md/);

      // Switch to second template: pointer block updates in place
      const secondScript = (
        await invokeInstaller("pulse-ops", "runner=node", {
          "x-forwarded-host": hostHeader,
          "x-forwarded-proto": "http",
        })
      ).body;
      const r2 = await spawnAsync(process.execPath, ["-e", secondScript], {
        cwd: dir,
      });
      assert.equal(r2.status, 0, r2.stderr);

      const agentsAfter2 = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
      assert.equal(
        (agentsAfter2.match(/<!-- tastefile:start -->/g) || []).length,
        1,
        "Pointer block must update idempotently"
      );
      assert.match(agentsAfter2, /\.tastefile\/pulse-ops-DESIGN\.md/);
      assert.ok(fs.existsSync(path.join(dir, ".tastefile", "pulse-ops-DESIGN.md")));
    });

    // 4. Custom DESIGN.md alone (no AGENTS/CLAUDE/GEMINI) is also protected
    await withTempDir(async (dir) => {
      fs.writeFileSync(path.join(dir, "DESIGN.md"), "# User Standalone Design\n", "utf8");
      const { body } = await invokeInstaller("fulcrum-growth", "runner=node", {
        "x-forwarded-host": hostHeader,
        "x-forwarded-proto": "http",
      });
      const res = await spawnAsync(process.execPath, ["-e", body], {
        cwd: dir,
      });
      assert.equal(res.status, 0, res.stderr);
      assert.equal(
        fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8"),
        "# User Standalone Design\n"
      );
      assert.ok(fs.existsSync(path.join(dir, ".tastefile", "fulcrum-growth-DESIGN.md")));
    });
  });
});

test(
  "powershell installer: valid JSON (no PSCustomObject), zero UTF-8 BOM, app/ detection, and custom DESIGN.md protection",
  { skip: !PS_BIN && "PowerShell not available on this platform" },
  async () => {
    await withStubServer(async ({ origin }) => {
      const hostHeader = new URL(origin).host;

      // Case 1: Flutter + .cursor -> JSON tokens + .mdc without UTF-8 BOM
      await withTempDir(async (dir) => {
        fs.mkdirSync(path.join(dir, ".cursor"), { recursive: true });
        fs.writeFileSync(path.join(dir, "pubspec.yaml"), "name: sample_app\n", "utf8");

        const { body } = await invokeInstaller("fulcrum-growth", "runner=ps", {
          "x-forwarded-host": hostHeader,
          "x-forwarded-proto": "http",
        });
        const psFile = path.join(dir, "_run_install.ps1");
        fs.writeFileSync(psFile, body, "utf8");

        const res = await spawnAsync(
          PS_BIN,
          ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile],
          { cwd: dir }
        );
        assert.equal(res.status, 0, `PS failed:\n${res.stdout}\n${res.stderr}`);

        const jsonPath = path.join(dir, "fulcrum-growth-tokens.json");
        const mdcPath = path.join(dir, ".cursor", "rules", "tastefile-design.mdc");
        const designPath = path.join(dir, "DESIGN.md");
        assert.ok(fs.existsSync(jsonPath), "Expected JSON tokens file");
        assert.ok(fs.existsSync(mdcPath), "Expected Cursor .mdc file");
        assert.ok(fs.existsSync(designPath), "Expected companion DESIGN.md alongside .mdc");

        assertNoUtf8Bom(jsonPath);
        assertNoUtf8Bom(mdcPath);
        assertNoUtf8Bom(designPath);

        const rawJson = fs.readFileSync(jsonPath, "utf8");
        assert.ok(
          !rawJson.startsWith("@{"),
          "JSON must not be corrupted into PowerShell PSCustomObject"
        );
        const parsed = JSON.parse(rawJson);
        assert.equal(parsed.$extensions["dev.tastefile"].source, "tastefile");
        assert.equal(parsed.$extensions["dev.tastefile"].slug, "fulcrum-growth");
        assert.equal(parsed.color.bg.$type, "color");
        assert.ok(parsed.color.bg.$value && parsed.color.bg.$extensions["dev.tastefile"].oklch);
        assert.ok(parsed.color.modes.light.bg.$value && parsed.color.modes.dark.bg.$value);

        const mdcText = fs.readFileSync(mdcPath, "utf8");
        assert.ok(mdcText.startsWith("---"), ".mdc frontmatter must start directly with --- (no BOM)");
        assert.match(mdcText, /alwaysApply:\s*false/);
        assert.match(mdcText, /\.\/DESIGN\.md/);
        assert.ok(mdcText.trim().split(/\r?\n/).length < 40, "Lean .mdc must be under 40 lines");
      });

      // Case 2: Existing Next.js root app/ (without Tailwind) + CLAUDE.md + custom DESIGN.md
      await withTempDir(async (dir) => {
        fs.mkdirSync(path.join(dir, "app"), { recursive: true });
        fs.writeFileSync(
          path.join(dir, "package.json"),
          JSON.stringify({ dependencies: { next: "^15.0.0", react: "^19.0.0" } }),
          "utf8"
        );
        fs.writeFileSync(path.join(dir, "CLAUDE.md"), "# Claude Repo Instructions\n", "utf8");
        fs.writeFileSync(path.join(dir, "DESIGN.md"), "# Custom User DESIGN.md\n", "utf8");

        const runPs = async (slug) => {
          const { body } = await invokeInstaller(slug, "runner=ps", {
            "x-forwarded-host": hostHeader,
            "x-forwarded-proto": "http",
          });
          const psFile = path.join(dir, `_install_${slug}.ps1`);
          fs.writeFileSync(psFile, body, "utf8");
          const res = await spawnAsync(
            PS_BIN,
            ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile],
            { cwd: dir }
          );
          assert.equal(res.status, 0, `PS (${slug}) failed:\n${res.stdout}\n${res.stderr}`);
        };

        await runPs("fulcrum-growth");

        // User DESIGN.md preserved untouched
        assert.equal(
          fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8"),
          "# Custom User DESIGN.md\n"
        );
        const isolated1 = path.join(dir, ".tastefile", "fulcrum-growth-DESIGN.md");
        const cssPath = path.join(dir, "app", "fulcrum-growth-tokens.css");
        const claudePath = path.join(dir, "CLAUDE.md");

        assert.ok(fs.existsSync(isolated1), "Expected isolated spec in .tastefile/");
        assert.ok(fs.existsSync(cssPath), "Expected tokens CSS in root app/");
        assertNoUtf8Bom(isolated1);
        assertNoUtf8Bom(cssPath);
        assertNoUtf8Bom(claudePath);

        const css = fs.readFileSync(cssPath, "utf8");
        assert.doesNotMatch(css, /@theme\b/, "Next.js without Tailwind must NOT emit @theme");
        assert.match(css, /:root\s*\{/);

        const claude1 = fs.readFileSync(claudePath, "utf8");
        assert.match(claude1, /\.tastefile\/fulcrum-growth-DESIGN\.md/);

        // Switch template: pointer block updates in place with zero BOM
        await runPs("pulse-ops");
        assertNoUtf8Bom(claudePath);
        const claude2 = fs.readFileSync(claudePath, "utf8");
        assert.equal((claude2.match(/<!-- tastefile:start -->/g) || []).length, 1);
        assert.match(claude2, /\.tastefile\/pulse-ops-DESIGN\.md/);
      });
    });
  }
);

test(
  "sh installer end-to-end execution: stack detection, app/ folder, custom DESIGN.md protection, idempotent pointer update",
  { skip: !SH_BIN && "POSIX sh not available on this platform" },
  async () => {
    await withStubServer(async ({ origin }) => {
      const hostHeader = new URL(origin).host;

      await withTempDir(async (dir) => {
        fs.mkdirSync(path.join(dir, "app"), { recursive: true });
        fs.writeFileSync(
          path.join(dir, "package.json"),
          JSON.stringify({ dependencies: { vue: "^3.5.0", tailwindcss: "^4.1.0" } }),
          "utf8"
        );
        fs.writeFileSync(path.join(dir, "AGENTS.md"), "# Existing Repo\n", "utf8");
        fs.writeFileSync(path.join(dir, "DESIGN.md"), "# User Architecture\n", "utf8");

        const runSh = async (slug) => {
          const { body } = await invokeInstaller(slug, "runner=sh", {
            "x-forwarded-host": hostHeader,
            "x-forwarded-proto": "http",
          });
          const res = await spawnAsync(SH_BIN, [], {
            cwd: dir,
            input: body,
          });
          assert.equal(res.status, 0, `sh (${slug}) failed:\n${res.stdout}\n${res.stderr}`);
        };

        await runSh("fulcrum-growth");

        assert.equal(
          fs.readFileSync(path.join(dir, "DESIGN.md"), "utf8"),
          "# User Architecture\n",
          "sh installer must not overwrite custom DESIGN.md"
        );
        assert.ok(fs.existsSync(path.join(dir, ".tastefile", "fulcrum-growth-DESIGN.md")));

        // Vue + Tailwind v4 should get @theme inline tokens in app/
        const cssPath = path.join(dir, "app", "fulcrum-growth-tokens.css");
        assert.ok(fs.existsSync(cssPath), "Expected tokens CSS in app/");
        const css = fs.readFileSync(cssPath, "utf8");
        assert.match(css, /@theme inline\s*\{/, "Vue + Tailwind v4 must allow tailwind-v4 @theme inline");

        const agents1 = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
        assert.match(agents1, /\.tastefile\/fulcrum-growth-DESIGN\.md/);
        assert.match(agents1, /Preserve this repository's existing stack/);

        // Switch template: pointer block updates idempotently!
        await runSh("pulse-ops");
        const agents2 = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
        assert.equal(
          (agents2.match(/<!-- tastefile:start -->/g) || []).length,
          1,
          "sh pointer block must update idempotently"
        );
        assert.match(agents2, /\.tastefile\/pulse-ops-DESIGN\.md/);
        assert.match(agents2, /Pulse Ops/);
      });

      // sh greenfield claude-md writes BOTH lean CLAUDE.md AND companion DESIGN.md
      await withTempDir(async (dir) => {
        const { body } = await invokeInstaller(
          "fulcrum-growth",
          "runner=sh&a=claude-md",
          {
            "x-forwarded-host": hostHeader,
            "x-forwarded-proto": "http",
          }
        );
        const res = await spawnAsync(SH_BIN, [], { cwd: dir, input: body });
        assert.equal(res.status, 0, `sh greenfield claude-md failed:\n${res.stdout}\n${res.stderr}`);
        assert.ok(fs.existsSync(path.join(dir, "CLAUDE.md")));
        assert.ok(fs.existsSync(path.join(dir, "DESIGN.md")));
        const claude = fs.readFileSync(path.join(dir, "CLAUDE.md"), "utf8");
        assert.ok(claude.trim().split(/\r?\n/).length < 40);
        assert.match(claude, /\.\/DESIGN\.md/);
      });
    });
  }
);

test("Phase 2 (A-02): installer t=shadcn-css writes ${slug}-shadcn.css cleanly across node, sh, and ps runners", async () => {
  await withStubServer(async ({ origin }) => {
    const hostHeader = new URL(origin).host;

    // 1. Node runner
    await withTempDir(async (dir) => {
      fs.mkdirSync(path.join(dir, "src", "app"), { recursive: true });
      const { status, body } = await invokeInstaller(
        "fulcrum-growth",
        "runner=node&t=shadcn-css",
        {
          "x-forwarded-host": hostHeader,
          "x-forwarded-proto": "http",
        }
      );
      assert.equal(status, 200);
      const res = await spawnAsync(process.execPath, ["-e", body], { cwd: dir });
      assert.equal(res.status, 0, res.stderr);

      const shadcnPath = path.join(dir, "src", "app", "fulcrum-growth-shadcn.css");
      assert.ok(fs.existsSync(shadcnPath), "Node installer must write src/app/fulcrum-growth-shadcn.css");
      const css = fs.readFileSync(shadcnPath, "utf8");
      assert.match(css, /:root\s*\{/);
      assert.match(css, /\.dark,/);
      assert.match(css, /--background:/);
      assert.match(css, /--primary-foreground:/);
      assert.match(css, /@theme inline\s*\{/);
    });

    // 2. Shell runner
    if (SH_BIN) {
      await withTempDir(async (dir) => {
        fs.mkdirSync(path.join(dir, "app"), { recursive: true });
        const { status, body } = await invokeInstaller(
          "pulse-ops",
          "runner=sh&t=shadcn-css",
          {
            "x-forwarded-host": hostHeader,
            "x-forwarded-proto": "http",
          }
        );
        assert.equal(status, 200);
        const syntax = spawnSync(SH_BIN, ["-n"], { input: body, encoding: "utf8" });
        assert.equal(syntax.status, 0, `sh -n failed: ${syntax.stderr}`);

        const res = await spawnAsync(SH_BIN, [], { cwd: dir, input: body });
        assert.equal(res.status, 0, `sh t=shadcn-css failed: ${res.stderr}`);

        const shadcnPath = path.join(dir, "app", "pulse-ops-shadcn.css");
        assert.ok(fs.existsSync(shadcnPath), "sh installer must write app/pulse-ops-shadcn.css");
        const css = fs.readFileSync(shadcnPath, "utf8");
        assert.match(css, /:root\s*\{/);
        assert.match(css, /\.light,/);
        assert.match(css, /\.dark,/);
        assert.match(css, /--destructive:/);
        assert.match(css, /@theme inline\s*\{/);
      });
    }

    // 3. PowerShell runner
    if (PS_BIN) {
      await withTempDir(async (dir) => {
        fs.mkdirSync(path.join(dir, "src", "styles"), { recursive: true });
        const { status, body } = await invokeInstaller(
          "fulcrum-growth",
          "runner=ps&t=shadcn-css",
          {
            "x-forwarded-host": hostHeader,
            "x-forwarded-proto": "http",
          }
        );
        assert.equal(status, 200);
        const psFile = path.join(dir, "_install_shadcn.ps1");
        fs.writeFileSync(psFile, body, "utf8");

        const res = await spawnAsync(
          PS_BIN,
          ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile],
          { cwd: dir }
        );
        assert.equal(res.status, 0, `ps t=shadcn-css failed:\n${res.stdout}\n${res.stderr}`);

        const shadcnPath = path.join(dir, "src", "styles", "fulcrum-growth-shadcn.css");
        assert.ok(fs.existsSync(shadcnPath), "ps installer must write src/styles/fulcrum-growth-shadcn.css");
        assertNoUtf8Bom(shadcnPath);
        const css = fs.readFileSync(shadcnPath, "utf8");
        assert.match(css, /:root\s*\{/);
        assert.match(css, /\.dark,/);
        assert.match(css, /--ring:/);
        assert.match(css, /@theme inline\s*\{/);
      });
    }
  });
});
