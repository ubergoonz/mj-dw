import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = readFileSync(new URL("./start-dev.sh", import.meta.url), "utf8");
let root: string;

function executable(path: string, content: string) {
  writeFileSync(path, `#!/bin/sh\n${content}\n`, { mode: 0o755 });
}

function start() {
  return spawnSync("bash", [join(root, "_local-dev/start-dev.sh")], {
    encoding: "utf8",
    env: { PATH: `${join(root, "bin")}:/usr/bin:/bin` },
  });
}

describe("local development startup", () => {
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "mj-dw-start-dev-"));
    for (const dir of ["_local-dev", "bin", "node_modules/.bin", "docs-site/node_modules/.bin"]) {
      mkdirSync(join(root, dir), { recursive: true });
    }
    writeFileSync(join(root, "_local-dev/start-dev.sh"), script);
    executable(join(root, "bin/npm"), "exit 0");
    executable(join(root, "node_modules/.bin/concurrently"), 'printf "%s\\n" "$@"');
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("explains how to install missing docs dependencies before launching servers", () => {
    const result = start();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("npm ci --prefix docs-site");
    expect(result.stdout).toBe("");
  });

  it("launches both servers when both dependency trees are installed", () => {
    executable(join(root, "docs-site/node_modules/.bin/docusaurus"), "exit 0");
    const result = start();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("--kill-others");
    expect(result.stdout).toContain("npm run dev:app -- --open");
    expect(result.stdout).toContain("npm run dev:docs");
  });

  it("reports missing app dependencies before checking docs", () => {
    rmSync(join(root, "node_modules/.bin/concurrently"));
    const result = start();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Project dependencies are missing");
    expect(result.stdout).toBe("");
  });
});
