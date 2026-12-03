import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { parseSkillFrontmatter, validateSkillDirectory } from "../src/validator/frontmatter.mjs";
import { validateToolkit } from "../src/validator/index.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const AI_SKILL_IDS = [
  "context-engineering", "llm-evaluation", "llm-integration", "prompt-engineering", "structured-output"
];
const PHASE_5B_SPECS = [
  ["backend", "rest-api-design"],
  ["backend", "authentication-authorization"],
  ["frontend", "typescript"],
  ["frontend", "react"],
  ["testing", "unit-testing"],
  ["testing", "integration-testing"],
  ["security", "security-review"]
];
const MODEL_LOCKIN_RE = /\b(gpt-4o|gpt-4-turbo|claude-3|claude-sonnet|deepseek-chat|deepseek-r1|gemini-2\.5)\b/i;

function readLf(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

function assertStandardSkill(reg, ownerBundle, id) {
  const entry = reg.skills.find((s) => s.id === id);
  assert.ok(entry, `Missing registry entry for ${id}`);
  assert.equal(entry.ownerBundle, ownerBundle);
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
  assert.equal(MODEL_LOCKIN_RE.test(body), false, `${id} SKILL.md contains hardcoded vendor model string`);
  const refsDir = path.join(ROOT, `skills/${ownerBundle}/${id}/references`);
  if (fs.existsSync(refsDir)) {
    for (const file of fs.readdirSync(refsDir).filter((f) => f.endsWith(".md"))) {
      const refBody = readLf(`skills/${ownerBundle}/${id}/references/${file}`);
      assert.equal(MODEL_LOCKIN_RE.test(refBody), false, `${id}/references/${file} contains hardcoded vendor model string`);
    }
  }
  return { entry, body };
}

test("all 5 AI Engineering V1 skills and bundles/ai-engineering.json satisfy budgets, metrics, and Decision A3/B3 rules", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation errors:\n${res.errors.join("\n")}`);
  const reg = JSON.parse(readLf("registry/skills.json"));
  assert.ok(reg.skills.length >= 25, "Expected at least 25 registered skills after Phase 5B");

  const aiBundle = JSON.parse(readLf("bundles/ai-engineering.json"));
  assert.deepEqual(aiBundle.requiredBundles, ["core"]);
  assert.deepEqual(aiBundle.plannedSkills, []);
  for (const id of AI_SKILL_IDS) {
    assert.ok(aiBundle.skills.includes(id), `bundles/ai-engineering.json missing ${id}`);
    const { entry } = assertStandardSkill(reg, "ai-engineering", id);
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
});

test("Phase 5B Backend, Frontend, Testing & Security skills uphold canonical security-review, Decision A2 Vercel hold, and Decision B3 notices", () => {
  const reg = JSON.parse(readLf("registry/skills.json"));
  for (const [bundle, id] of PHASE_5B_SPECS) {
    assertStandardSkill(reg, bundle, id);
  }
  const coreBundle = JSON.parse(readLf("bundles/core.json"));
  const secBundle = JSON.parse(readLf("bundles/security.json"));
  const backBundle = JSON.parse(readLf("bundles/backend.json"));
  const frontBundle = JSON.parse(readLf("bundles/frontend.json"));
  const testBundle = JSON.parse(readLf("bundles/testing.json"));

  assert.equal(coreBundle.skills.length, 13);
  assert.ok(coreBundle.skills.includes("security-review"));
  assert.deepEqual(coreBundle.plannedSkills, []);
  assert.deepEqual(secBundle.skills, ["security-review"]);
  assert.deepEqual(backBundle.skills, ["authentication-authorization", "fastapi", "rest-api-design"]);
  assert.deepEqual(frontBundle.skills, ["react", "typescript"]);
  assert.deepEqual(testBundle.skills, ["integration-testing", "unit-testing"]);
  assert.equal(fs.existsSync(path.join(ROOT, "skills/core/security-review")), false, "Duplicate core/security-review forbidden");

  const secEntry = reg.skills.find((s) => s.id === "security-review");
  assert.deepEqual(secEntry.bundles, ["security", "core"]);
  assert.equal(secEntry.license.spdx, "MIT / Apache-2.0");
  const secLic = readLf("skills/security/security-review/LICENSE.txt");
  const secNotice = readLf("skills/security/security-review/NOTICE.txt");
  assert.ok(secLic.includes("MIT License") && secLic.includes("Apache License"));
  assert.ok(secNotice.includes("Section 4(b)") && secNotice.includes("248b8a4c2574212218cf6b219c9d8c6eca1eefca") && secNotice.includes("49f948faa9258a0c61caceaf225e179651397431"));

  const reactEntry = reg.skills.find((s) => s.id === "react");
  assert.equal(reactEntry.strategy, "AUTHOR");
  assert.deepEqual(reactEntry.origin.repositories, ["https://react.dev/"]);
  assert.equal(readLf("skills/frontend/react/SKILL.md").toLowerCase().includes("vercel-labs"), false);

  const restLic = readLf("skills/backend/rest-api-design/LICENSE.txt");
  const restNotice = readLf("skills/backend/rest-api-design/NOTICE.txt");
  assert.ok(restLic.includes("MIT License") && restLic.includes("Addy Osmani"));
  assert.ok(restNotice.includes("e997ac5b9a74eab332d5e9793bb38a38c8cfdd74"));

  const regIds = new Set(reg.skills.map((s) => s.id));
  for (const deferred of ["nextjs", "graphql", "grpc", "rag-engineering", "django", "e2e-testing", "secure-coding"]) {
    assert.equal(regIds.has(deferred), false, `Deferred V2/V3 skill '${deferred}' must not be registered in V1`);
  }

  const notice = readLf("NOTICE");
  const ledger = readLf("THIRD_PARTY_LICENSES.md");
  for (const p of ["skills/ai-engineering/context-engineering", "skills/backend/rest-api-design", "skills/security/security-review"]) {
    assert.ok(notice.includes(p), `NOTICE missing ${p}`);
    assert.ok(ledger.includes(p), `THIRD_PARTY_LICENSES.md missing ${p}`);
  }
});

test("Phase 5C completes all 27 distinct V1 skills covering 30 V1 capabilities across 7 V1 bundles with zero Zalo coupling", () => {
  const reg = JSON.parse(readLf("registry/skills.json"));
  assert.equal(reg.skills.length, 27, "V1 must register exactly 27 distinct skills");
  assert.equal(reg.skills.filter((s) => s.priority.startsWith("V1_")).length, 27);

  const dev = assertStandardSkill(reg, "browser-extension", "browser-extension-development");
  const sec = assertStandardSkill(reg, "browser-extension", "browser-extension-security");
  assert.equal(dev.entry.contextBudget.referenceCount, 3);
  const absorbedIds = (dev.entry.absorbedCapabilities ?? []).map((c) => c.capabilityId).sort();
  assert.deepEqual(absorbedIds, ["browser-messaging", "browser-service-worker", "content-script", "dom-observation"]);
  assert.ok(sec.body.includes("Manifest Least-Privilege") && sec.body.includes("Confused-Deputy"));

  const extBundle = JSON.parse(readLf("bundles/browser-extension.json"));
  assert.deepEqual(extBundle.requiredBundles, ["core"]);
  assert.deepEqual(extBundle.skills, ["browser-extension-development", "browser-extension-security"]);
  assert.deepEqual(extBundle.plannedSkills, []);

  const bundleFiles = fs.readdirSync(path.join(ROOT, "bundles")).filter((f) => f.endsWith(".json")).sort();
  assert.deepEqual(bundleFiles, ["ai-engineering.json", "backend.json", "browser-extension.json", "core.json", "frontend.json", "security.json", "testing.json"]);
  for (const bf of bundleFiles) {
    const b = JSON.parse(readLf(`bundles/${bf}`));
    assert.deepEqual(b.plannedSkills ?? [], [], `${bf} must have empty plannedSkills once V1 completes`);
  }
  const v1Consolidated = ["content-script", "dom-observation", "browser-messaging"];
  for (const capId of v1Consolidated) {
    assert.ok(absorbedIds.includes(capId), `Missing V1 consolidated capability ${capId}`);
  }
  assert.equal(reg.skills.length + v1Consolidated.length, 30, "V1 must cover exactly 30 capabilities (27 distinct + 3 consolidated)");
  for (const s of reg.skills) {
    assert.equal(readLf(s.canonicalPath).toLowerCase().includes("zalo"), false, `Reusable skill ${s.id} must not hardcode Zalo`);
  }
});
