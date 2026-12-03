import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import {
  installSkills,
  listCatalog,
  planInstall,
  validateTarget,
} from "../src/installer/index.mjs";

const ROOT = process.cwd();
const CLI_PATH = path.join(ROOT, "bin", "antikit.mjs");

function makeTempWorkspace(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function runCliSubprocess(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
}

test("listCatalog reports all 27 V1 skills, 7 V1 bundles, and 2 profiles", () => {
  const catalog = listCatalog(ROOT);
  assert.equal(catalog.skillCount, 27);
  assert.equal(catalog.bundleCount, 7);
  assert.deepEqual(catalog.profiles.map((p) => p.id), ["harness", "standalone"]);
  assert.ok(catalog.bundles.some((b) => b.id === "core" && b.skillCount === 13));
  assert.ok(catalog.bundles.some((b) => b.id === "security" && b.skills.includes("security-review")));
});

test("planInstall and --dry-run resolve transitive bundles, deduplicate security-review, and perform zero writes", () => {
  const target = makeTempWorkspace("antikit-plan-");
  try {
    const plan = planInstall(ROOT, { targetDir: target, profileId: "standalone", bundleIds: ["security", "backend"] });
    assert.equal(plan.ok, true);
    assert.equal(plan.dryRun, true);
    assert.deepEqual(plan.resolvedBundles, ["backend", "core", "security"]);
    assert.deepEqual(plan.deduplicatedSkills, ["security-review"]);
    assert.equal(plan.resolvedSkills.length, 16);
    assert.ok(plan.summary.create > 0);
    assert.equal(fs.existsSync(path.join(target, ".agents")), false);

    const dry = installSkills(ROOT, { targetDir: target, profileId: "standalone", bundleIds: ["core"], dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(dry.writesPerformed, 0);
    assert.equal(fs.existsSync(path.join(target, ".agents")), false);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("fresh standalone install works without Harness, deduplicates core+security, preserves legal files, and is idempotent", () => {
  const target = makeTempWorkspace("antikit-standalone-");
  try {
    const first = installSkills(ROOT, { targetDir: target, profileId: "standalone", bundleIds: ["core", "security"] });
    assert.equal(first.ok, true);
    assert.equal(first.resolvedSkills.length, 13);
    assert.deepEqual(first.deduplicatedSkills, ["security-review"]);
    assert.ok(first.writesPerformed > 0);
    assert.equal(first.manifestUpdated, true);
    assert.equal(fs.existsSync(path.join(target, ".harness")), false);
    assert.equal(fs.existsSync(path.join(target, "AGENTS.md")), false);
    assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "security-review", "SKILL.md")), true);
    assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "security-review", "LICENSE.txt")), true);
    assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "security-review", "NOTICE.txt")), true);
    assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "code-review", "LICENSE.txt")), true);
    assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "code-review", "NOTICE.txt")), true);

    const check = validateTarget(ROOT, target, { strictHashes: true });
    assert.equal(check.ok, true);
    assert.equal(check.intact, true);
    assert.equal(check.installedSkills.length, 13);

    const second = installSkills(ROOT, { targetDir: target, profileId: "standalone", bundleIds: ["core", "security"] });
    assert.equal(second.writesPerformed, 0);
    assert.equal(second.manifestUpdated, false);
    assert.equal(second.summary.create, 0);
    assert.equal(second.summary.update, 0);
    assert.ok(second.summary.unchanged > 0);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("user-modified and unmanaged files are preserved under preserve-user-skip and preserve-user-sidecar", () => {
  const target = makeTempWorkspace("antikit-conflicts-");
  try {
    installSkills(ROOT, { targetDir: target, profileId: "standalone", skillIds: ["fastapi"] });
    const managedSkillMd = path.join(target, ".agents", "skills", "fastapi", "SKILL.md");
    const customManaged = "# user customized fastapi skill\n";
    fs.writeFileSync(managedSkillMd, customManaged, "utf8");

    const preExistingDir = path.join(target, ".agents", "skills", "react");
    fs.mkdirSync(preExistingDir, { recursive: true });
    const unmanagedSkillMd = path.join(preExistingDir, "SKILL.md");
    const customUnmanaged = "# pre-existing user react skill\n";
    fs.writeFileSync(unmanagedSkillMd, customUnmanaged, "utf8");

    const skipRun = installSkills(ROOT, {
      targetDir: target,
      profileId: "harness",
      skillIds: ["fastapi", "react"],
      conflictPolicy: "preserve-user-skip",
    });
    assert.equal(skipRun.summary["conflict-skip"], 2);
    assert.equal(fs.readFileSync(managedSkillMd, "utf8"), customManaged);
    assert.equal(fs.readFileSync(unmanagedSkillMd, "utf8"), customUnmanaged);

    const sidecarRun = installSkills(ROOT, {
      targetDir: target,
      profileId: "standalone",
      skillIds: ["fastapi", "react"],
      conflictPolicy: "preserve-user-sidecar",
    });
    assert.equal(sidecarRun.summary["conflict-sidecar"], 2);
    assert.equal(fs.readFileSync(managedSkillMd, "utf8"), customManaged);
    assert.equal(fs.readFileSync(unmanagedSkillMd, "utf8"), customUnmanaged);
    const fastapiSidecar = path.join(target, ".agents", ".antikit-conflicts", "fastapi", "SKILL.md");
    const reactSidecar = path.join(target, ".agents", ".antikit-conflicts", "react", "SKILL.md");
    assert.equal(fs.existsSync(fastapiSidecar), true);
    assert.equal(fs.existsSync(reactSidecar), true);
    assert.ok(fs.readFileSync(fastapiSidecar, "utf8").includes("name: fastapi"));

    const validation = validateTarget(ROOT, target);
    assert.equal(validation.ok, true);
    assert.equal(validation.intact, false);
    assert.deepEqual(validation.modifiedFiles, [".agents/skills/fastapi/SKILL.md"]);
    const strictValidation = validateTarget(ROOT, target, { strictHashes: true });
    assert.equal(strictValidation.ok, false);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});

test("bin/antikit.mjs CLI executes help, list, plan, install, validate, and fails cleanly on invalid args", () => {
  const target = makeTempWorkspace("antikit-cli-");
  try {
    const helpRes = runCliSubprocess(["--help"]);
    assert.equal(helpRes.status, 0);
    assert.ok(helpRes.stdout.includes("AntiKit CLI"));

    const listRes = runCliSubprocess(["list", "--json"]);
    assert.equal(listRes.status, 0);
    assert.equal(JSON.parse(listRes.stdout).skillCount, 27);

    const dryRes = runCliSubprocess(["install", "--target", target, "--skills", "structured-output", "--dry-run", "--json"]);
    assert.equal(dryRes.status, 0);
    assert.equal(JSON.parse(dryRes.stdout).dryRun, true);
    assert.equal(fs.existsSync(path.join(target, ".agents")), false);

    const instRes = runCliSubprocess(["install", "--target", target, "--profile", "standalone", "--skills", "structured-output", "--json"]);
    assert.equal(instRes.status, 0);
    assert.deepEqual(JSON.parse(instRes.stdout).resolvedSkills, ["structured-output"]);

    const valRes = runCliSubprocess(["validate", "--target", target, "--strict-hashes", "--json"]);
    assert.equal(valRes.status, 0);
    assert.equal(JSON.parse(valRes.stdout).intact, true);

    const badRes = runCliSubprocess(["install", "--target", target, "--unknown-flag", "--json"]);
    assert.equal(badRes.status, 1);
    assert.equal(JSON.parse(badRes.stderr).ok, false);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
});
