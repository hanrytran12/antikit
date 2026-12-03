import * as assert from "node:assert/strict";
import * as cp from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { test } from "node:test";
import { extractRelativeLinks, parseSkillFrontmatter } from "../src/validator/frontmatter.mjs";
import { hasCrlfBytes, readSafeUtf8File, resolveContainedFile } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "registry/skills.json"), "utf8"));
const PHASE3_IDS = new Set(["code-review", "fastapi", "project-ideation"]);
const PHASE3_SKILLS = REG.skills.filter((s) => PHASE3_IDS.has(s.id));

function sha256File(absPath) {
  return crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");
}

function copyTreeNoSymlinks(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, `Unexpected symlink in source: ${entry.name}`);
    const s = path.join(srcDir, entry.name);
    const d = path.join(dstDir, entry.name);
    if (entry.isDirectory()) copyTreeNoSymlinks(s, d);
    else if (entry.isFile()) fs.copyFileSync(s, d);
  }
}

function installFlattenedSkills(targetRoot) {
  const skillsDest = path.join(targetRoot, ".agents", "skills");
  fs.mkdirSync(skillsDest, { recursive: true });
  for (const s of PHASE3_SKILLS) {
    const srcDir = path.join(ROOT, "skills", s.ownerBundle, s.id);
    const dstDir = path.join(skillsDest, s.id);
    copyTreeNoSymlinks(srcDir, dstDir);
  }
  return skillsDest;
}

function discoverOneLevelSkills(agentsSkillsDir) {
  return fs.readdirSync(agentsSkillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.isSymbolicLink() && fs.existsSync(path.join(agentsSkillsDir, e.name, "SKILL.md")))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b));
}

function findBashExecutable() {
  if (process.platform === "win32") {
    const gitBash = "C:\\Program Files\\Git\\bin\\bash.exe";
    if (fs.existsSync(gitBash)) return gitBash;
  }
  return "bash";
}

test("Fixture S (Standalone): flattened .agents/skills layout, 1-level scan, refs, legal files, and context footprint", () => {
  const fixtureS = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-fixture-s-"));
  try {
    const skillsDir = installFlattenedSkills(fixtureS);
    // Negative control: 2-level nested directory must NOT be discovered by 1-level scan
    const nestedDir = path.join(skillsDir, "nested-bundle", "nested-skill");
    fs.mkdirSync(nestedDir, { recursive: true });
    fs.writeFileSync(path.join(nestedDir, "SKILL.md"), "---\nname: nested-skill\ndescription: \"Nested control. Don't use.\"\n---\n# Nested\n");

    const discovered = discoverOneLevelSkills(skillsDir);
    assert.deepEqual(discovered, ["code-review", "fastapi", "project-ideation"]);

    let totalDescChars = 0;
    let totalSkillBytes = 0;
    let totalRefBytes = 0;
    for (const s of PHASE3_SKILLS) {
      const skillRel = `.agents/skills/${s.id}/SKILL.md`;
      const sf = readSafeUtf8File(fixtureS, skillRel);
      assert.equal(hasCrlfBytes(sf.buffer), false);
      const parsed = parseSkillFrontmatter(sf.text);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.fields.name, s.id);
      totalDescChars += parsed.fields.description.trim().length;
      totalSkillBytes += sf.buffer.length;
      assert.ok(sf.buffer.length <= 20000 && sf.buffer.length < 24000);

      const links = extractRelativeLinks(parsed.body);
      assert.ok(links.length >= 1, `${s.id} must link at least 1 progressive reference`);
      for (const relLink of links) {
        assert.equal(relLink.includes("\\"), false, `Backslash in link: ${relLink}`);
        const resolved = resolveContainedFile(fixtureS, `.agents/skills/${s.id}/${relLink}`);
        const refBuf = fs.readFileSync(resolved);
        assert.equal(hasCrlfBytes(refBuf), false);
        totalRefBytes += refBuf.length;
      }

      if (s.strategy === "ADAPT") {
        assert.ok(readSafeUtf8File(fixtureS, `.agents/skills/${s.id}/LICENSE.txt`).text.includes("MIT License"));
        assert.ok(readSafeUtf8File(fixtureS, `.agents/skills/${s.id}/NOTICE.txt`).text.includes("Pinned Commit SHA"));
      } else {
        assert.equal(fs.existsSync(path.join(skillsDir, s.id, "LICENSE.txt")), false);
        assert.equal(fs.existsSync(path.join(skillsDir, s.id, "NOTICE.txt")), false);
      }
    }
    assert.equal(totalDescChars, 818);
    assert.equal(totalSkillBytes, 24070);
    assert.equal(totalRefBytes, 18137);
  } finally {
    fs.rmSync(fixtureS, { recursive: true, force: true });
  }
});

test("Fixture H (Harness-Governed): .agents/skills coexists with Harness V2 without collisions or protected-file mutation", () => {
  const fixtureH = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-fixture-h-"));
  try {
    const coreFiles = [
      "AGENTS.md", "ANTIGRAVITY.md", "feature_list.json", "progress.md", "session-handoff.md",
      "clean-state-checklist.md", "evaluator-rubric.md", "quality-document.md", "maker-prompt.md",
      "checker-prompt.md", "loop-state.md", ".gitignore", "init.sh", "tools/audit-harness.sh",
      "docs/ARCHITECTURE.md", "docs/PRODUCT.md", "docs/RELIABILITY.md", "skills/harness-creator/SKILL.md"
    ];
    const baselineHashes = new Map();
    for (const rel of coreFiles) {
      const src = path.join(ROOT, rel);
      const dst = path.join(fixtureH, rel);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      baselineHashes.set(rel, sha256File(dst));
    }
    copyTreeNoSymlinks(path.join(ROOT, "evaluations"), path.join(fixtureH, "evaluations"));

    installFlattenedSkills(fixtureH);
    const manifestPath = path.join(fixtureH, ".agents", ".antikit-manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify({ schemaVersion: "1.0.0", profile: "harness", installedSkills: ["code-review", "fastapi", "project-ideation"] }, null, 2) + "\n");

    const harnessProfile = JSON.parse(fs.readFileSync(path.join(ROOT, "profiles/harness.json"), "utf8"));
    for (const protectedPath of harnessProfile.protectedPaths) {
      assert.equal(protectedPath.startsWith(".agents/skills"), false);
      assert.notEqual(protectedPath, ".agents/.antikit-manifest.json");
    }

    for (const [rel, beforeHash] of baselineHashes.entries()) {
      assert.equal(sha256File(path.join(fixtureH, rel)), beforeHash, `Protected file mutated: ${rel}`);
    }

    const bashExe = findBashExecutable();
    const audit = cp.spawnSync(bashExe, ["tools/audit-harness.sh", "."], { cwd: fixtureH, encoding: "utf8" });
    assert.equal(audit.status, 0, `audit-harness.sh failed in Fixture H:\n${audit.stdout}\n${audit.stderr}`);
    assert.ok(audit.stdout.includes("Audit Result: PASSED"), "Expected PASSED from audit-harness.sh");
    assert.ok(audit.stdout.includes("skills/ contains 1 skill(s)"), "Harness root skills/ must stay isolated from .agents/skills/");
  } finally {
    fs.rmSync(fixtureH, { recursive: true, force: true });
  }
});

test("registry/skills.json stays deterministically sorted and preserves honest STATIC_VALIDATED/DOCS_VERIFIED/NOT_RUN gates", () => {
  const ids = REG.skills.map((s) => s.id);
  assert.deepEqual(ids, [...ids].sort((a, b) => a.localeCompare(b)));
  for (const s of REG.skills) {
    assert.equal(s.status, "STATIC_VALIDATED");
    assert.equal(s.compatibility.antigravity, "DOCS_VERIFIED");
    assert.equal(s.evaluation.behavioralStatus, "NOT_RUN");
  }
});
