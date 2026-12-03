import * as assert from "node:assert/strict";
import * as cp from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { test } from "node:test";
import { countLines, extractRelativeLinks, parseSkillFrontmatter } from "../src/validator/frontmatter.mjs";
import { hasCrlfBytes, readSafeUtf8File, resolveContainedFile } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "registry/skills.json"), "utf8"));
const BUNDLE_IDS = ["ai-engineering", "backend", "browser-extension", "core", "frontend", "security", "testing"];
const CORE_HARNESS_FILES = [
  "AGENTS.md", "ANTIGRAVITY.md", "feature_list.json", "progress.md", "session-handoff.md",
  "clean-state-checklist.md", "evaluator-rubric.md", "quality-document.md", "maker-prompt.md",
  "checker-prompt.md", "loop-state.md", ".gitignore", "init.sh", "tools/audit-harness.sh",
  "docs/ARCHITECTURE.md", "docs/PRODUCT.md", "docs/RELIABILITY.md", "skills/harness-creator/SKILL.md"
];

function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

function copyTreeNoSymlinks(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, `Unexpected symlink: ${entry.name}`);
    const s = path.join(srcDir, entry.name);
    const d = path.join(dstDir, entry.name);
    if (entry.isDirectory()) copyTreeNoSymlinks(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

function resolveBundlesToUniqueSkills(bundleIds) {
  const byId = new Map(REG.skills.map((s) => [s.id, s]));
  const selected = new Map();
  let rawRefs = 0;
  for (const bId of bundleIds) {
    const b = JSON.parse(fs.readFileSync(path.join(ROOT, "bundles", `${bId}.json`), "utf8"));
    for (const sId of b.skills) {
      rawRefs += 1;
      const entry = byId.get(sId);
      assert.ok(entry, `Unknown skill '${sId}' in bundle '${bId}'`);
      if (selected.has(sId)) assert.equal(selected.get(sId).canonicalPath, entry.canonicalPath);
      else selected.set(sId, entry);
    }
  }
  return { rawRefs, skills: [...selected.values()].sort((a, b) => a.id.localeCompare(b.id)) };
}

function installAllFlattened(targetRoot, skills) {
  const dest = path.join(targetRoot, ".agents", "skills");
  fs.mkdirSync(dest, { recursive: true });
  for (const s of skills) {
    copyTreeNoSymlinks(path.join(ROOT, "skills", s.ownerBundle, s.id), path.join(dest, s.id));
  }
  return dest;
}

function discoverOneLevelSkills(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.isSymbolicLink() && fs.existsSync(path.join(dir, e.name, "SKILL.md")))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
}

function findBash() {
  return process.platform === "win32" && fs.existsSync("C:\\Program Files\\Git\\bin\\bash.exe")
    ? "C:\\Program Files\\Git\\bin\\bash.exe" : "bash";
}

test("Full V1 Fixture S (Standalone): all 27 skills, 7 bundles, security-review dedup, 1-level scan, legal files, and exact footprints", () => {
  const { rawRefs, skills } = resolveBundlesToUniqueSkills(BUNDLE_IDS);
  assert.equal(rawRefs, 28, "Expected 28 raw bundle memberships (27 skills + shared security-review)");
  assert.equal(skills.length, 27);

  const fixtureS = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-v1-fixture-s-"));
  try {
    const skillsDir = installAllFlattened(fixtureS, skills);
    const nestedDir = path.join(skillsDir, "nested-bundle", "ignored-skill");
    fs.mkdirSync(nestedDir, { recursive: true });
    fs.writeFileSync(path.join(nestedDir, "SKILL.md"), "---\nname: ignored-skill\ndescription: \"Nested control. Don't use.\"\n---\n# Nested\n");
    assert.deepEqual(discoverOneLevelSkills(skillsDir), skills.map((s) => s.id));

    let totalDesc = 0; let totalLines = 0; let totalBytes = 0; let totalRefs = 0; let totalRefBytes = 0;
    let adaptCount = 0; let authorCount = 0;
    for (const s of skills) {
      const sf = readSafeUtf8File(fixtureS, `.agents/skills/${s.id}/SKILL.md`);
      assert.equal(hasCrlfBytes(sf.buffer), false);
      const parsed = parseSkillFrontmatter(sf.text);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.fields.name, s.id);
      const descLen = parsed.fields.description.trim().length;
      assert.ok(descLen <= 350 && sf.buffer.length <= 20000 && sf.buffer.length < 24000);
      totalDesc += descLen; totalLines += countLines(sf.text); totalBytes += sf.buffer.length;

      const links = extractRelativeLinks(parsed.body);
      assert.ok(links.some((l) => l.startsWith("references/")), `${s.id} missing reference link`);
      for (const rel of links) {
        assert.equal(rel.includes("\\"), false, `Backslash in link ${rel}`);
        const buf = fs.readFileSync(resolveContainedFile(fixtureS, `.agents/skills/${s.id}/${rel}`));
        assert.equal(hasCrlfBytes(buf), false);
        if (rel.startsWith("references/")) { totalRefs += 1; totalRefBytes += buf.length; }
      }
      if (s.strategy === "ADAPT") {
        adaptCount += 1;
        assert.ok(readSafeUtf8File(fixtureS, `.agents/skills/${s.id}/LICENSE.txt`).text.trim().length > 50);
        assert.ok(readSafeUtf8File(fixtureS, `.agents/skills/${s.id}/NOTICE.txt`).text.includes("Pinned Commit SHA"));
      } else {
        authorCount += 1;
        assert.equal(fs.existsSync(path.join(skillsDir, s.id, "LICENSE.txt")), false);
        assert.equal(fs.existsSync(path.join(skillsDir, s.id, "NOTICE.txt")), false);
      }
    }
    assert.equal(adaptCount, 12); assert.equal(authorCount, 15);
    assert.equal(totalDesc, 8347); assert.equal(totalLines, 1507);
    assert.equal(totalBytes, 170212); assert.equal(totalRefs, 31); assert.equal(totalRefBytes, 89951);
  } finally {
    fs.rmSync(fixtureS, { recursive: true, force: true });
  }
});

test("Full V1 Fixture H (Harness-Governed): all 27 skills pass init.sh and audit-harness.sh with 18-file SHA-256 invariance", () => {
  const { skills } = resolveBundlesToUniqueSkills(BUNDLE_IDS);
  const fixtureH = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-v1-fixture-h-"));
  try {
    const baselineHashes = new Map();
    for (const rel of CORE_HARNESS_FILES) {
      const dst = path.join(fixtureH, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(path.join(ROOT, rel), dst);
      baselineHashes.set(rel, sha256File(dst));
    }
    copyTreeNoSymlinks(path.join(ROOT, "evaluations"), path.join(fixtureH, "evaluations"));
    fs.writeFileSync(path.join(fixtureH, "package.json"), JSON.stringify({
      name: "fixture-h-sample", private: true,
      scripts: { check: "node -e \"console.log('ok')\"", test: "node -e \"console.log('ok')\"" }
    }, null, 2) + "\n");

    installAllFlattened(fixtureH, skills);
    fs.writeFileSync(path.join(fixtureH, ".agents", ".antikit-manifest.json"), JSON.stringify({
      schemaVersion: "1.0.0", profile: "harness", installedBundles: BUNDLE_IDS, installedSkills: skills.map((s) => s.id)
    }, null, 2) + "\n");

    for (const [rel, hash] of baselineHashes.entries()) {
      assert.equal(sha256File(path.join(fixtureH, rel)), hash, `Protected Harness file mutated: ${rel}`);
    }
    const bashExe = findBash();
    const initRes = cp.spawnSync(bashExe, ["init.sh"], { cwd: fixtureH, encoding: "utf8" });
    assert.equal(initRes.status, 0, `init.sh failed:\n${initRes.stdout}\n${initRes.stderr}`);
    assert.ok(initRes.stdout.includes("Result: PASSED"));

    const auditRes = cp.spawnSync(bashExe, ["tools/audit-harness.sh", "."], { cwd: fixtureH, encoding: "utf8" });
    assert.equal(auditRes.status, 0, `audit-harness.sh failed:\n${auditRes.stdout}\n${auditRes.stderr}`);
    assert.ok(auditRes.stdout.includes("Audit Result: PASSED") && auditRes.stdout.includes("skills/ contains 1 skill(s)"));
  } finally {
    fs.rmSync(fixtureH, { recursive: true, force: true });
  }
});

test("Cross-skill activation boundaries are explicit across all 11 high-overlap V1 skill pairs", () => {
  const byId = new Map(REG.skills.map((s) => [s.id, fs.readFileSync(path.join(ROOT, s.canonicalPath), "utf8").toLowerCase()]));
  const pairs = [
    ["project-ideation", "requirement-analysis"], ["requirement-analysis", "implementation-planning"],
    ["system-design", "architecture-decision"], ["architecture-decision", "technical-documentation"],
    ["code-review", "security-review"], ["security-review", "browser-extension-security"],
    ["testing-strategy", "unit-testing"], ["testing-strategy", "integration-testing"],
    ["llm-integration", "structured-output"], ["prompt-engineering", "context-engineering"],
    ["verification", "llm-evaluation"]
  ];
  for (const [a, b] of pairs) {
    assert.ok(byId.get(a).includes(b), `${a} must explicitly delineate boundary with ${b}`);
    assert.ok(byId.get(b).includes(a), `${b} must explicitly delineate boundary with ${a}`);
  }
  assert.ok(byId.get("verification").includes("npx harness gate"));
});
