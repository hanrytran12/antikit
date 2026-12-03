import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { parseSkillFrontmatter, validateSkillDirectory } from "../src/validator/frontmatter.mjs";
import { validateToolkit } from "../src/validator/index.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const ALL_CORE_OWNED_IDS = [
  "architecture-decision",
  "code-review",
  "implementation-planning",
  "project-ideation",
  "refactoring",
  "requirement-analysis",
  "system-design",
  "systematic-debugging",
  "technical-documentation",
  "technical-research",
  "testing-strategy",
  "verification"
];

function readLf(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

test("all 12 owned Core Engineering V1 skills satisfy Skill Standard budgets, exact metrics, and Decision B3 provenance", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation errors:\n${res.errors.join("\n")}`);
  const reg = JSON.parse(readLf("registry/skills.json"));
  assert.ok(reg.skills.length >= 13, "Expected at least 13 registered skills after Phase 4B");

  const coreBundle = JSON.parse(readLf("bundles/core.json"));
  for (const id of ALL_CORE_OWNED_IDS) {
    assert.ok(coreBundle.skills.includes(id), `bundles/core.json missing ${id}`);
    const entry = reg.skills.find((s) => s.id === id);
    assert.ok(entry, `Missing registry entry for ${id}`);
    assert.equal(entry.ownerBundle, "core");
    assert.equal(entry.status, "STATIC_VALIDATED");
    assert.equal(entry.compatibility.antigravity, "DOCS_VERIFIED");
    assert.equal(entry.evaluation.behavioralStatus, "NOT_RUN");
    assert.ok(entry.contextBudget.descriptionChars <= 350, `${id} description > 350 chars`);
    assert.ok(entry.contextBudget.skillLines <= 250, `${id} SKILL.md > 250 lines`);
    assert.ok(entry.contextBudget.skillBytes <= 20000, `${id} SKILL.md > 20KB`);
    assert.ok(entry.contextBudget.referenceCount >= 1, `${id} requires >= 1 on-demand reference`);

    const check = validateSkillDirectory(ROOT, entry);
    assert.deepEqual(check.errors, []);
    assert.deepEqual(check.metrics, entry.contextBudget);

    const parsed = parseSkillFrontmatter(readLf(entry.canonicalPath));
    assert.equal(parsed.ok, true);
    assert.match(parsed.fields.description, /Don't use for/i);

    if (entry.strategy === "ADAPT") {
      assert.ok(readLf(`skills/core/${id}/LICENSE.txt`).includes("MIT License"));
      assert.ok(readLf(`skills/core/${id}/NOTICE.txt`).includes("Pinned Commit SHA"));
    } else {
      assert.equal(fs.existsSync(path.join(ROOT, `skills/core/${id}/LICENSE.txt`)), false);
      assert.equal(fs.existsSync(path.join(ROOT, `skills/core/${id}/NOTICE.txt`)), false);
    }
  }
});

test("Phase 4A and 4B Core skills maintain crisp activation boundaries and Harness non-interference", () => {
  const checks = [
    ["requirement-analysis", ["Capability Map", "Out of Scope (Deferred)", "Delta Spec", "references/spec-and-delta-templates.md"]],
    ["system-design", ["Simplicity Bias", "trust boundaries", "Failure Modes", "references/architecture-tradeoff-checklist.md"]],
    ["implementation-planning", ["plans/<feature-id>.md", "harness scope-check", "Vertical Slices", "references/plan-and-task-templates.md"]],
    ["technical-research", ["VERIFIED", "ASSUMPTION", "UNKNOWN", "BLOCKED", "references/source-audit-template.md"]],
    ["architecture-decision", ["Match Existing Repository Conventions First", "Reversibility", "Superseded by ADR-NNN", "references/adr-template-and-lifecycle.md"]],
    ["systematic-debugging", ["Three-Strike Architecture Gate", "Pin with a Failing Test First", "references/debugging-techniques.md"]],
    ["refactoring", ["Chesterton's Fence", "Preserve Behavior Exactly", "500+", "references/simplification-patterns.md"]],
    ["testing-strategy", ["Risk-Based Test Layer Decision Matrix", "Anti-Coverage-Theater", "references/regression-and-flakiness.md"]],
    ["verification", ["Standalone vs. Antigravity Harness V2", "npx harness gate", "RUN FRESH", "references/verification-matrix.md"]],
    ["technical-documentation", ["architecture-decision", "Git-backed", "can't tell", "references/doc-templates-and-drift.md"]]
  ];
  for (const [id, tokens] of checks) {
    const body = readLf(`skills/core/${id}/SKILL.md`);
    for (const tok of tokens) assert.ok(body.includes(tok), `${id} missing '${tok}'`);
  }
  const notice = readLf("NOTICE");
  const ledger = readLf("THIRD_PARTY_LICENSES.md");
  for (const adapted of ["architecture-decision", "code-review", "implementation-planning", "project-ideation", "refactoring", "requirement-analysis", "systematic-debugging", "technical-documentation", "verification"]) {
    assert.ok(notice.includes(adapted), `NOTICE missing ${adapted}`);
    assert.ok(ledger.includes(adapted), `THIRD_PARTY_LICENSES.md missing ${adapted}`);
  }
});
