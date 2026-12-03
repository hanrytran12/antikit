import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { parseSkillFrontmatter, validateSkillDirectory } from "../src/validator/frontmatter.mjs";
import { validateToolkit } from "../src/validator/index.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const PHASE4A_IDS = [
  "architecture-decision",
  "implementation-planning",
  "requirement-analysis",
  "system-design",
  "technical-research"
];

function readLf(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

test("Phase 4A Core skills satisfy Skill Standard budgets, exact metrics, and Decision B3 provenance", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation errors:\n${res.errors.join("\n")}`);
  const reg = JSON.parse(readLf("registry/skills.json"));
  assert.ok(reg.skills.length >= 8, "Expected at least 8 registered skills after Phase 4A");

  for (const id of PHASE4A_IDS) {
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

test("Phase 4A Core skills maintain crisp activation boundaries and Harness non-interference", () => {
  const req = readLf("skills/core/requirement-analysis/SKILL.md");
  for (const tok of ["Capability Map", "Out of Scope (Deferred)", "Delta Spec", "project-ideation", "implementation-planning", "references/spec-and-delta-templates.md"]) {
    assert.ok(req.includes(tok), `requirement-analysis missing '${tok}'`);
  }
  const sys = readLf("skills/core/system-design/SKILL.md");
  for (const tok of ["Simplicity Bias", "trust boundaries", "Failure Modes", "ASSUMPTION", "references/architecture-tradeoff-checklist.md"]) {
    assert.ok(sys.includes(tok), `system-design missing '${tok}'`);
  }
  const plan = readLf("skills/core/implementation-planning/SKILL.md");
  for (const tok of ["plans/<feature-id>.md", "harness scope-check", "Vertical Slices", "Review-Focus", "references/plan-and-task-templates.md"]) {
    assert.ok(plan.includes(tok), `implementation-planning missing '${tok}'`);
  }
  const research = readLf("skills/core/technical-research/SKILL.md");
  for (const tok of ["VERIFIED", "ASSUMPTION", "UNKNOWN", "BLOCKED", "Untrusted Source Rule", "references/source-audit-template.md"]) {
    assert.ok(research.includes(tok), `technical-research missing '${tok}'`);
  }
  const adr = readLf("skills/core/architecture-decision/SKILL.md");
  for (const tok of ["Match Existing Repository Conventions First", "Reversibility", "Superseded by ADR-NNN", "Never Delete", "references/adr-template-and-lifecycle.md"]) {
    assert.ok(adr.includes(tok), `architecture-decision missing '${tok}'`);
  }
  const notice = readLf("NOTICE");
  const ledger = readLf("THIRD_PARTY_LICENSES.md");
  for (const adapted of ["architecture-decision", "implementation-planning", "requirement-analysis"]) {
    assert.ok(notice.includes(adapted), `NOTICE missing ${adapted}`);
    assert.ok(ledger.includes(adapted), `THIRD_PARTY_LICENSES.md missing ${adapted}`);
  }
});
