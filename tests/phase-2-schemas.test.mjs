import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { countLines, hasCrlfBytes } from "../scripts/verify-repo.mjs";

const ROOT = process.cwd();
const SCHEMAS_DIR = path.join(ROOT, "schemas");
const SCENARIOS_DIR = path.join(ROOT, "evals", "scenarios");
const REQUIRED_SCHEMAS = [
  "skill-registry.schema.json", "bundle.schema.json", "profile.schema.json", "eval-scenario.schema.json"
];
const REQUIRED_DOCS = [
  "ARCHITECTURE.md", "PRODUCT.md", "RELIABILITY.md", "SKILL_STANDARD.md", "REGISTRY_SPEC.md",
  "BUNDLES_AND_PROFILES.md", "LICENSING.md", "ANTIGRAVITY_COMPATIBILITY.md",
  "HARNESS_INTEGRATION.md", "EVALUATION.md", "RUNTIME_VALIDATION_PLAN.md", "IMPLEMENTATION_BACKLOG.md"
];
const REQUIRED_SCENARIOS = ["project-ideation.json", "fastapi.json", "code-review.json"];
const ALLOWED_SPDX = new Set([
  "Apache-2.0", "MIT", "MIT / Apache-2.0", "Apache-2.0 / MIT", "BSD-2-Clause", "BSD-3-Clause", "ISC"
]);
const REQUIRED_DIMENSIONS = [
  "skill-activation", "negative-activation", "instruction-following", "technical-correctness",
  "output-quality", "scope-compliance", "context-consumption", "harness-compatibility"
];
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateEvalScenario(sc) {
  const errors = [];
  if (!sc || typeof sc !== "object") return ["Scenario must be a JSON object"];
  if (!/^eval-[a-z0-9-]+$/.test(String(sc.scenarioId ?? ""))) errors.push("Invalid scenarioId");
  if (!KEBAB_RE.test(String(sc.skillId ?? ""))) errors.push("Invalid skillId");
  if (!["PROCESS", "KNOWLEDGE", "EVALUATION"].includes(sc.skillType)) errors.push("Invalid skillType");
  if (!["NOT_RUN", "BLOCKED", "PASS", "FAIL"].includes(sc.executionStatus)) errors.push("Invalid executionStatus");
  if (!sc.evaluationTarget || sc.evaluationTarget.modelAgnosticSkill !== true || sc.evaluationTarget.comparisonMode !== "baseline-vs-with-skill") {
    errors.push("evaluationTarget must enforce modelAgnosticSkill=true and baseline-vs-with-skill");
  }
  const dims = Array.isArray(sc.dimensions) ? new Set(sc.dimensions) : new Set();
  for (const d of REQUIRED_DIMENSIONS) if (!dims.has(d)) errors.push(`Missing evaluation dimension: ${d}`);
  if (!Array.isArray(sc.cases) || sc.cases.length < 3) {
    errors.push("cases[] must contain at least 3 cases");
  } else {
    const kinds = new Set(sc.cases.map((c) => c.kind));
    if (!kinds.has("positive")) errors.push("Missing positive activation case");
    if (!kinds.has("negative")) errors.push("Missing negative activation case");
    if (!kinds.has("harness-governance")) errors.push("Missing harness-governance case");
    for (const c of sc.cases) {
      if (c.kind === "positive" && c.expectedActivation !== true) errors.push(`${c.id}: positive case must expect activation=true`);
      if (c.kind === "negative" && c.expectedActivation !== false) errors.push(`${c.id}: negative case must expect activation=false`);
      if (!Array.isArray(c.expectedBehaviors) || !c.expectedBehaviors.length) errors.push(`${c.id}: missing expectedBehaviors`);
      if (!Array.isArray(c.forbiddenBehaviors) || !c.forbiddenBehaviors.length) errors.push(`${c.id}: missing forbiddenBehaviors`);
    }
  }
  const cb = sc.contextBudgetChecks;
  if (!cb || cb.maxDescriptionChars > 1024 || cb.maxSkillLines >= 500 || cb.maxSkillBytes > 20000) {
    errors.push("contextBudgetChecks exceeds Antigravity/AntiKit hard ceilings");
  }
  return errors;
}

export function validateRegistrySample(reg) {
  const errors = [];
  if (!reg || reg.repositoryLicense !== "Apache-2.0" || !Array.isArray(reg.skills)) {
    return ["Registry requires repositoryLicense='Apache-2.0' and skills[]"];
  }
  const ids = new Set();
  const paths = new Set();
  for (const s of reg.skills) {
    if (!KEBAB_RE.test(String(s.id ?? "")) || ids.has(s.id)) errors.push(`Invalid or duplicate id: ${String(s.id)}`);
    else ids.add(s.id);
    if (!Array.isArray(s.bundles) || s.bundles[0] !== s.ownerBundle) errors.push(`${s.id}: bundles[0] must equal ownerBundle`);
    const expPath = `skills/${s.ownerBundle}/${s.id}/SKILL.md`;
    if (s.canonicalPath !== expPath || paths.has(expPath)) errors.push(`${s.id}: invalid or duplicate canonicalPath`);
    else paths.add(expPath);
    if (!s.license || !ALLOWED_SPDX.has(s.license.spdx)) errors.push(`${s.id}: non-allowlisted SPDX license`);
    if (s.strategy === "AUTHOR" && s.license?.spdx !== "Apache-2.0") errors.push(`${s.id}: AUTHOR skill must use Apache-2.0`);
    if (s.strategy !== "AUTHOR" && s.license?.preserveUpstreamLicense !== true) errors.push(`${s.id}: upstream skill must preserveUpstreamLicense`);
    if (!s.contextBudget || s.contextBudget.skillLines >= 500 || s.contextBudget.skillBytes > 20000 || s.contextBudget.descriptionChars > 1024) {
      errors.push(`${s.id}: contextBudget exceeds hard limits`);
    }
    if (s.status === "RELEASE_READY" && (s.evaluation?.behavioralStatus !== "PASS" || s.compatibility?.antigravity !== "RUNTIME_VERIFIED")) {
      errors.push(`${s.id}: RELEASE_READY requires behavioral PASS and RUNTIME_VERIFIED`);
    }
  }
  return errors;
}

export function validateProfileSample(prof) {
  const errors = [];
  if (!prof || !["standalone", "harness"].includes(prof.id)) return ["Profile id must be standalone or harness"];
  if (prof.defaultInstallRoot !== ".agents/skills") errors.push("defaultInstallRoot must be .agents/skills");
  if (prof.managedManifestPath !== ".agents/.antikit-manifest.json") errors.push("managedManifestPath mismatch");
  if (prof.forbidRootRuleMutation !== true) errors.push("forbidRootRuleMutation must be true");
  if (prof.id === "harness" && prof.activeReviewGuard !== true) errors.push("harness profile must enable activeReviewGuard");
  const sc = prof.securityControls ?? {};
  for (const k of ["rejectPathTraversal", "rejectSymlinkEscape", "enforceDestinationContainment", "verifyManifestHashes", "forbidUntrustedScriptExecution"]) {
    if (sc[k] !== true) errors.push(`securityControls.${k} must be true`);
  }
  return errors;
}

test("all Phase 2 JSON schemas exist, use pure LF, and follow Draft 2020-12 strict structure", () => {
  for (const name of REQUIRED_SCHEMAS) {
    const full = path.join(SCHEMAS_DIR, name);
    assert.equal(fs.existsSync(full), true, `Missing schemas/${name}`);
    const buf = fs.readFileSync(full);
    assert.equal(hasCrlfBytes(buf), false, `CRLF in schemas/${name}`);
    const schema = JSON.parse(buf.toString("utf8"));
    assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
    assert.equal(schema.type, "object");
    assert.equal(schema.additionalProperties, false);
    assert.ok(Array.isArray(schema.required) && schema.required.length >= 4);
  }
  const regSchema = JSON.parse(fs.readFileSync(path.join(SCHEMAS_DIR, "skill-registry.schema.json"), "utf8"));
  const licProps = regSchema.$defs.skillEntry.properties.license.properties;
  assert.ok("licenseFilePath" in licProps && "noticeFilePath" in licProps, "Decision B3 license/notice separation required");
  assert.ok(regSchema.$defs.skillEntry.required.includes("priority"), "priority must be required in skill registry schema");
  const bundleSchema = JSON.parse(fs.readFileSync(path.join(SCHEMAS_DIR, "bundle.schema.json"), "utf8"));
  assert.equal(bundleSchema.properties.skills.minItems, 0);
  assert.ok("plannedSkills" in bundleSchema.properties);
});

test("Apache-2.0 legal artifacts and all 12 Phase 2 docs plus evals/scenarios/README.md pass hygiene checks", () => {
  const licBuf = fs.readFileSync(path.join(ROOT, "LICENSE"));
  assert.equal(hasCrlfBytes(licBuf), false);
  const licText = licBuf.toString("utf8");
  assert.ok(licText.includes("Apache License") && licText.includes("Version 2.0, January 2004"));
  for (const rel of ["NOTICE", "THIRD_PARTY_LICENSES.md", "evals/scenarios/README.md"]) {
    const buf = fs.readFileSync(path.join(ROOT, rel));
    assert.equal(hasCrlfBytes(buf), false, `CRLF in ${rel}`);
    assert.ok(countLines(buf.toString("utf8")) < 200, `${rel} must be < 200 lines`);
  }
  assert.equal(JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).license, "Apache-2.0");
  for (const doc of REQUIRED_DOCS) {
    const buf = fs.readFileSync(path.join(ROOT, "docs", doc));
    assert.equal(hasCrlfBytes(buf), false, `CRLF in docs/${doc}`);
    const lines = countLines(buf.toString("utf8"));
    assert.ok(lines > 5 && lines < 200, `docs/${doc} has ${lines} lines`);
  }
});

test("all three Phase 3 representative evaluation scenarios under evals/scenarios/ are valid and NOT_RUN", () => {
  for (const file of REQUIRED_SCENARIOS) {
    const buf = fs.readFileSync(path.join(SCENARIOS_DIR, file));
    assert.equal(hasCrlfBytes(buf), false, `CRLF in evals/scenarios/${file}`);
    const sc = JSON.parse(buf.toString("utf8"));
    assert.deepEqual(validateEvalScenario(sc), [], `Errors in ${file}`);
    assert.equal(sc.executionStatus, "NOT_RUN");
  }
});

test("Phase 2 schema validators fail closed on malformed scenarios, registry entries, and unsafe profiles", () => {
  const sc = JSON.parse(fs.readFileSync(path.join(SCENARIOS_DIR, "fastapi.json"), "utf8"));
  sc.dimensions = ["skill-activation"];
  sc.cases = sc.cases.filter((c) => c.kind !== "negative");
  sc.contextBudgetChecks.maxSkillBytes = 25000;
  const scErrs = validateEvalScenario(sc);
  assert.ok(scErrs.some((e) => e.includes("Missing evaluation dimension: negative-activation")));
  assert.ok(scErrs.some((e) => e.includes("Missing negative activation case")));
  assert.ok(scErrs.some((e) => e.includes("exceeds Antigravity/AntiKit hard ceilings")));

  const badReg = {
    repositoryLicense: "Apache-2.0",
    skills: [{
      id: "security-review", ownerBundle: "security", bundles: ["core", "security"],
      canonicalPath: "skills/core/security-review/SKILL.md", strategy: "ADAPT",
      license: { spdx: "CC-BY-SA-4.0", preserveUpstreamLicense: false },
      contextBudget: { descriptionChars: 1200, skillLines: 500, skillBytes: 24001 },
      compatibility: { antigravity: "DOCS_VERIFIED" },
      evaluation: { behavioralStatus: "NOT_RUN" }, status: "RELEASE_READY"
    }]
  };
  const regErrs = validateRegistrySample(badReg);
  for (const msg of ["bundles[0] must equal ownerBundle", "invalid or duplicate canonicalPath", "non-allowlisted SPDX", "preserveUpstreamLicense", "exceeds hard limits", "RELEASE_READY requires"]) {
    assert.ok(regErrs.some((e) => e.includes(msg)), `Missing reg error: ${msg}`);
  }
  const profErrs = validateProfileSample({
    id: "harness", defaultInstallRoot: "skills", managedManifestPath: "bad",
    forbidRootRuleMutation: false, activeReviewGuard: false, securityControls: { rejectPathTraversal: false }
  });
  for (const msg of ["defaultInstallRoot", "forbidRootRuleMutation", "activeReviewGuard", "rejectPathTraversal"]) {
    assert.ok(profErrs.some((e) => e.includes(msg)), `Missing prof error: ${msg}`);
  }
});
