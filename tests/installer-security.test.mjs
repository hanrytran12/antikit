import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import {
  assertContainedPath,
  assertNotProtected,
  installSkills,
  loadToolkitCatalog,
  planInstall,
  validateTarget,
} from "../src/installer/index.mjs";

const ROOT = process.cwd();
const LINK_TYPE = process.platform === "win32" ? "junction" : "dir";

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("installer rejects path traversal, drive letters, UNC paths, NUL bytes, and invalid skill or bundle IDs", () => {
  const target = makeTempDir("antikit-sec-path-");
  try {
    for (const badId of ["../escape", "core/../../etc", "C:\\Windows", "\\\\server\\share", "bad\x00id", "UpperCase"]) {
      assert.throws(() => planInstall(ROOT, { targetDir: target, skillIds: [badId] }), /Invalid skill identifier/);
      assert.throws(() => planInstall(ROOT, { targetDir: target, bundleIds: [badId] }), /Invalid bundle identifier/);
    }
    assert.throws(() => planInstall(ROOT, { targetDir: `${target}\x00evil`, skillIds: ["fastapi"] }), /Invalid target directory/);
    assert.throws(() => assertContainedPath(target, "../outside.txt"), /Path traversal|Unsafe relative path/);
    assert.throws(() => assertContainedPath(target, "C:/Windows/win.ini"), /Unsafe relative path/);
    assert.throws(() => assertContainedPath(target, "\\\\server\\share\\x"), /Unsafe relative path/);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("installer and target validator reject symlink and Windows directory junction escapes", () => {
  const target = makeTempDir("antikit-sec-junc-");
  const outside = makeTempDir("antikit-sec-outside-");
  const linkTarget = path.join(os.tmpdir(), `antikit-root-link-${Date.now()}`);
  try {
    fs.symlinkSync(outside, linkTarget, LINK_TYPE);
    assert.throws(() => planInstall(ROOT, { targetDir: linkTarget, skillIds: ["fastapi"] }), /Symlink or junction rejected/);

    fs.mkdirSync(path.join(target, ".agents", "skills"), { recursive: true });
    fs.symlinkSync(outside, path.join(target, ".agents", "skills", "fastapi"), LINK_TYPE);
    assert.throws(() => installSkills(ROOT, { targetDir: target, skillIds: ["fastapi"] }), /Symlink or junction rejected/);
    assert.deepEqual(fs.readdirSync(outside), []);
  } finally {
    fs.rmSync(linkTarget, { recursive: true, force: true });
    fs.rmSync(target, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test("installer and target validator fail closed on malformed or unsafe .agents/.antikit-manifest.json", () => {
  const target = makeTempDir("antikit-sec-manifest-");
  try {
    fs.mkdirSync(path.join(target, ".agents"), { recursive: true });
    const manifestPath = path.join(target, ".agents", ".antikit-manifest.json");

    fs.writeFileSync(manifestPath, "{ not valid json", "utf8");
    assert.throws(() => installSkills(ROOT, { targetDir: target, skillIds: ["fastapi"] }), /Malformed JSON/);
    assert.throws(() => validateTarget(ROOT, target), /Malformed JSON/);

    fs.writeFileSync(manifestPath, JSON.stringify({
      schemaVersion: "1.0.0",
      toolkitName: "antikit",
      toolkitVersion: "0.1.0",
      profile: "standalone",
      installRoot: ".agents/skills",
      installedBundles: [],
      skills: {
        fastapi: {
          version: "0.1.0",
          ownerBundle: "backend",
          canonicalPath: "skills/backend/fastapi/SKILL.md",
          files: { "../escape.md": `sha256:${"a".repeat(64)}` },
        },
      },
    }), "utf8");
    assert.throws(() => installSkills(ROOT, { targetDir: target, skillIds: ["fastapi"] }), /Path traversal/);
    assert.throws(() => validateTarget(ROOT, target), /Path traversal/);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("harness profile protects all 12 Harness paths and blocks installation during active review", () => {
  const catalog = loadToolkitCatalog(ROOT);
  const harnessProfile = catalog.profileMap.get("harness");
  for (const rel of [
    "AGENTS.md", "ANTIGRAVITY.md", "GEMINI.md", ".agents/rules/custom.md",
    "feature_list.json", "init.sh", "tools/audit-harness.sh", "tools/ci-verify.sh",
    ".github/workflows/harness-ci.yml", ".harness/runtime-state.json",
    "evaluations/evaluation-report-x.md", "skills/harness-creator/SKILL.md",
  ]) {
    assert.throws(() => assertNotProtected(rel, harnessProfile), /Refusing to modify protected path/);
  }

  const target = makeTempDir("antikit-sec-guard-");
  try {
    fs.mkdirSync(path.join(target, ".harness"), { recursive: true });
    fs.writeFileSync(path.join(target, ".harness", "runtime-state.json"), JSON.stringify({
      activeRun: { featureId: "feat-1", phase: "awaiting_review" },
    }), "utf8");
    assert.throws(
      () => installSkills(ROOT, { targetDir: target, profileId: "harness", skillIds: ["fastapi"] }),
      /Active Harness review guard blocked installation/
    );

    fs.writeFileSync(path.join(target, ".harness", "runtime-state.json"), JSON.stringify({ activeRun: null }), "utf8");
    fs.writeFileSync(path.join(target, "feature_list.json"), JSON.stringify({
      features: [{ id: "feat-2", status: "pending-review" }],
    }), "utf8");
    assert.throws(
      () => installSkills(ROOT, { targetDir: target, profileId: "harness", skillIds: ["fastapi"] }),
      /feature 'feat-2' is 'pending-review'/
    );

    fs.writeFileSync(path.join(target, "feature_list.json"), JSON.stringify({
      features: [{ id: "feat-2", status: "pass" }],
    }), "utf8");
    const okRun = installSkills(ROOT, { targetDir: target, profileId: "harness", skillIds: ["fastapi"] });
    assert.equal(okRun.ok, true);
    assert.equal(okRun.profile, "harness");
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("partial write failure and manifest write failure trigger complete atomic rollback", () => {
  const freshTarget = makeTempDir("antikit-sec-rb-fresh-");
  const updateTarget = makeTempDir("antikit-sec-rb-update-");
  try {
    let countA = 0;
    assert.throws(() => installSkills(ROOT, {
      targetDir: freshTarget,
      skillIds: ["fastapi", "code-review"],
      writeFile: (dest, buf) => {
        countA += 1;
        if (countA === 3) throw new Error("simulated disk failure mid-install");
        fs.writeFileSync(dest, buf);
      },
    }), /Install failed and rolled back cleanly/);
    assert.equal(fs.existsSync(path.join(freshTarget, ".agents")), false);

    installSkills(ROOT, { targetDir: updateTarget, skillIds: ["fastapi"] });
    const manifestAbs = path.join(updateTarget, ".agents", ".antikit-manifest.json");
    const priorManifest = fs.readFileSync(manifestAbs, "utf8");

    assert.throws(() => installSkills(ROOT, {
      targetDir: updateTarget,
      skillIds: ["code-review"],
      writeFile: (dest, buf) => {
        if (dest === manifestAbs) throw new Error("simulated manifest write failure");
        fs.writeFileSync(dest, buf);
      },
    }), /Install failed and rolled back cleanly/);
    assert.equal(fs.readFileSync(manifestAbs, "utf8"), priorManifest);
    assert.equal(fs.existsSync(path.join(updateTarget, ".agents", "skills", "code-review")), false);
    assert.equal(validateTarget(ROOT, updateTarget, { strictHashes: true }).intact, true);
  } finally {
    fs.rmSync(freshTarget, { recursive: true, force: true });
    fs.rmSync(updateTarget, { recursive: true, force: true });
  }
});

test("distribution independence: zero runtime deps, zero script/network calls, and clean npm pack tarball", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.private, true);
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.bin?.antikit, "./bin/antikit.mjs");
  assert.ok(pkg.files.includes("!skills/harness-creator/**"));

  const installerFiles = [
    ...fs.readdirSync(path.join(ROOT, "src", "installer")).map((f) => path.join(ROOT, "src", "installer", f)),
    path.join(ROOT, "bin", "antikit.mjs"),
  ];
  for (const filePath of installerFiles) {
    const src = fs.readFileSync(filePath, "utf8");
    assert.equal(/child_process|node:http|node:https|\bfetch\s*\(|export\s+default\b/.test(src), false, `Forbidden pattern in ${filePath}`);
  }

  const packOut = JSON.parse(execSync("npm pack --dry-run --json", { cwd: ROOT, encoding: "utf8" }))[0];
  const packedPaths = packOut.files.map((f) => f.path);
  assert.equal(packedPaths.some((p) => p.includes("harness-creator")), false);
  assert.equal(packedPaths.some((p) => p.startsWith(".harness/") || p.startsWith("evaluations/")), false);
  assert.equal(packedPaths.filter((p) => /^skills\/[^/]+\/[^/]+\/SKILL\.md$/.test(p)).length, 27);
  assert.equal(packedPaths.filter((p) => p.endsWith("/LICENSE.txt")).length, 12);
  assert.equal(packedPaths.filter((p) => p.endsWith("/NOTICE.txt")).length, 12);
  assert.equal(packOut.bundled.length, 0);
});
