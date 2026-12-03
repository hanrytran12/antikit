import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { parseSkillFrontmatter, validateSkillDirectory } from "../src/validator/frontmatter.mjs";
import { validateToolkit } from "../src/validator/index.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const AI_SKILL_IDS = [
  "context-engineering",
  "llm-evaluation",
  "llm-integration",
  "prompt-engineering",
  "structured-output"
];
const MODEL_LOCKIN_RE = /\b(gpt-4o|gpt-4-turbo|claude-3|claude-sonnet|deepseek-chat|deepseek-r1|gemini-2\.5)\b/i;

function readLf(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

test("all 5 AI Engineering V1 skills and bundles/ai-engineering.json satisfy budgets, metrics, and Decision A3/B3 rules", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation errors:\n${res.errors.join("\n")}`);
  const reg = JSON.parse(readLf("registry/skills.json"));
  assert.ok(reg.skills.length >= 18, "Expected at least 18 registered skills after Phase 5A");

  const aiBundle = JSON.parse(readLf("bundles/ai-engineering.json"));
  assert.deepEqual(aiBundle.requiredBundles, ["core"]);
  assert.deepEqual(aiBundle.plannedSkills, []);
  for (const id of AI_SKILL_IDS) {
    assert.ok(aiBundle.skills.includes(id), `bundles/ai-engineering.json missing ${id}`);
    const entry = reg.skills.find((s) => s.id === id);
    assert.ok(entry, `Missing registry entry for ${id}`);
    assert.equal(entry.ownerBundle, "ai-engineering");
    assert.equal(entry.compatibility.modelAgnostic, true);
    assert.equal(entry.status, "STATIC_VALIDATED");
    assert.equal(entry.compatibility.antigravity, "DOCS_VERIFIED");
    assert.equal(entry.evaluation.behavioralStatus, "NOT_RUN");
    assert.ok(entry.contextBudget.descriptionChars <= 350, `${id} description > 350 chars`);
    assert.ok(entry.contextBudget.skillLines <= 250, `${id} SKILL.md > 250 lines`);
    assert.ok(entry.contextBudget.skillBytes <= 20000, `${id} SKILL.md > 20KB`);
    assert.ok(entry.contextBudget.referenceCount >= 1, `${id} requires >= 1 reference`);

    const check = validateSkillDirectory(ROOT, entry);
    assert.deepEqual(check.errors, []);
    assert.deepEqual(check.metrics, entry.contextBudget);

    const body = readLf(entry.canonicalPath);
    const parsed = parseSkillFrontmatter(body);
    assert.equal(parsed.ok, true);
    assert.match(parsed.fields.description, /Don't use for/i);
    assert.equal(MODEL_LOCKIN_RE.test(body), false, `${id} contains hardcoded vendor model string`);

    if (entry.strategy === "ADAPT") {
      assert.ok(readLf(`skills/ai-engineering/${id}/LICENSE.txt`).includes("MIT License"));
      assert.ok(readLf(`skills/ai-engineering/${id}/NOTICE.txt`).includes("Pinned Commit SHA"));
    } else {
      assert.equal(fs.existsSync(path.join(ROOT, `skills/ai-engineering/${id}/LICENSE.txt`)), false);
      assert.equal(fs.existsSync(path.join(ROOT, `skills/ai-engineering/${id}/NOTICE.txt`)), false);
    }
  }
});

test("AI Engineering skills enforce deterministic-vs-agentic discipline and crisp activation boundaries", () => {
  const checks = [
    ["llm-integration", ["Deterministic Workflow vs. Agentic Loop Gate", "structured-output", "Retry-After", "references/resilience-and-streaming.md"]],
    ["prompt-engineering", ["Role Separation", "Delimiters Are Defense-in-Depth", "Abstain", "references/prompt-patterns-and-defense.md"]],
    ["context-engineering", ["20,000-token", "AGENTS.md", "Trust-Tier Separation", "references/context-budget-and-hygiene.md"]],
    ["structured-output", ["Constrained Decoding", "Two-Stage Validation", "finishReason", "schemaVersion", "references/validation-retry-and-evolution.md"]],
    ["llm-evaluation", ["Deterministic Code & Schema Checks", "Blind", "npx harness gate", "references/rubrics-and-ab-harness.md"]]
  ];
  for (const [id, tokens] of checks) {
    const body = readLf(`skills/ai-engineering/${id}/SKILL.md`);
    for (const tok of tokens) {
      assert.ok(body.toLowerCase().includes(tok.toLowerCase()), `${id} missing '${tok}'`);
    }
  }
  assert.ok(readLf("NOTICE").includes("skills/ai-engineering/context-engineering"));
  assert.ok(readLf("THIRD_PARTY_LICENSES.md").includes("skills/ai-engineering/context-engineering"));
});
