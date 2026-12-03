import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { validateToolkit } from "../src/validator/index.mjs";
import { validateEvalScenarioData } from "../src/validator/manifest-rules.mjs";
import { hasCrlfBytes } from "../src/validator/path-safety.mjs";

const ROOT = process.cwd();
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, "registry/skills.json"), "utf8"));
const SCENARIO_DIR = path.join(ROOT, "evals/scenarios");

function readLf(relPath) {
  const buf = fs.readFileSync(path.join(ROOT, relPath));
  assert.equal(hasCrlfBytes(buf), false, `CRLF detected in ${relPath}`);
  return buf.toString("utf8");
}

test("all 27 V1 skills have schema-valid scenarios plus cross-skill-workflows.json (28 total)", () => {
  const res = validateToolkit(ROOT);
  assert.equal(res.ok, true, `Toolkit validation errors:\n${res.errors.join("\n")}`);
  assert.equal(res.counts.skills, 27);
  assert.equal(res.counts.scenarios, 28);

  const files = fs.readdirSync(SCENARIO_DIR).filter((f) => f.endsWith(".json")).sort();
  assert.equal(files.length, 28);
  assert.ok(files.includes("cross-skill-workflows.json"));

  const seenScenarioIds = new Set();
  for (const s of REG.skills) {
    assert.equal(s.evaluation.scenarioPath, `evals/scenarios/${s.id}.json`, `${s.id} missing linked scenarioPath`);
    const sc = JSON.parse(readLf(s.evaluation.scenarioPath));
    assert.deepEqual(validateEvalScenarioData(sc), [], `Scenario errors for ${s.id}`);
    assert.equal(sc.skillId, s.id);
    assert.equal(sc.skillType, s.skillType);
    assert.equal(sc.scenarioId, `eval-${s.id}`);
    assert.equal(seenScenarioIds.has(sc.scenarioId), false);
    seenScenarioIds.add(sc.scenarioId);
    assert.equal(sc.executionStatus, "NOT_RUN", `${s.id} scenario must stay NOT_RUN without DeepSeek + native App verification`);
    assert.ok(sc.cases.length >= 4, `${s.id} scenario should include positive/negative/boundary/harness cases`);
  }

  const xskill = JSON.parse(readLf("evals/scenarios/cross-skill-workflows.json"));
  assert.deepEqual(validateEvalScenarioData(xskill), []);
  assert.equal(xskill.scenarioId, "eval-cross-skill-workflows");
  assert.equal(xskill.executionStatus, "NOT_RUN");
  assert.ok(xskill.cases.length >= 4);
});

test("Phase 7 preserves honest non-promotion gates and documents controlled A/B + improvement loop", () => {
  for (const s of REG.skills) {
    assert.equal(s.status, "STATIC_VALIDATED", `${s.id} must not be prematurely promoted to EVALUATED`);
    assert.equal(s.compatibility.antigravity, "DOCS_VERIFIED", `${s.id} must stay DOCS_VERIFIED without native App run`);
    assert.equal(s.evaluation.behavioralStatus, "NOT_RUN", `${s.id} must keep behavioralStatus=NOT_RUN without DeepSeek eval`);
  }

  const report = readLf("evals/reports/phase-7-behavioral-evaluation-2026-12-03.md");
  for (const needle of [
    "Decision B8",
    "BLOCKED",
    "NOT_RUN",
    "structured-output",
    "browser-extension-development",
    "security-review",
    "react",
    "cross-skill-workflows",
    "Improvement Loop",
    "Pre-Fix (v1)",
    "Post-Fix (v2)",
    "9` distinct V1 skills",
    "18` remaining V1 skills",
    "9 + 18 = 27"
  ]) {
    assert.ok(report.includes(needle), `Phase 7 report missing '${needle}'`);
  }

  const secBody = readLf("skills/security/security-review/SKILL.md");
  assert.ok(secBody.includes("symlink-safe containment") && secBody.includes("non-blocking async I/O"));
});
