import * as assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { test } from "node:test";
import { countLines, hasCrlfBytes } from "../scripts/verify-repo.mjs";

const RESEARCH_DIR = path.join(process.cwd(), "research");
const INVENTORY_PATH = path.join(RESEARCH_DIR, "skill-inventory.json");
const REQUIRED_DOCS = [
  "REPOSITORY_ASSESSMENT.md", "COMPATIBILITY_REPORT.md", "SOURCE_INVENTORY.md", "LICENSE_AUDIT.md",
  "SKILL_INVENTORY.md", "GAP_ANALYSIS.md", "ARCHITECTURE_PROPOSAL.md", "V1_BACKLOG_PROPOSAL.md"
];
const VALID_TYPES = new Set(["PROCESS", "KNOWLEDGE", "EVALUATION"]);
const VALID_LAYERS = new Set(["L1_ENGINEERING", "L2_DOMAIN", "L3_TECHNOLOGY"]);
const VALID_STRATEGIES = new Set(["REUSE", "ADAPT", "MERGE", "AUTHOR", "REWRITE", "EXCLUDE", "LICENSE_BLOCKED"]);
const VALID_PRIORITIES = new Set(["V1_P0", "V1_P1", "V1_CONSOLIDATED", "V2_BACKLOG", "V3_BACKLOG"]);
const VALID_RELEVANCE = new Set(["HIGH", "MEDIUM", "LOW"]);
const ALLOWED_PERMISSIVE_LICENSES = new Set([
  "MIT", "Apache-2.0", "MIT / Apache-2.0", "Apache-2.0 / MIT", "BSD-2-Clause", "BSD-3-Clause", "ISC"
]);
const AUTHOR_DEFAULT_PLAT = "None when authored natively for Antigravity.";
const OFFICIAL_DOCS_REV = "official-docs-2026-12-02";
const REQ_STRINGS = [
  "purpose", "sourceRevision", "applicableLicense", "technicalRelevance", "qualityAssessment",
  "platformSpecificAssumptions", "harnessCompatibilityConcerns", "researchEvidence", "remainingUncertainties"
];
const REQ_ARRAYS = ["candidateSourceRepositories", "sourcePaths", "requiredModifications"];

function countBy(items, key) {
  const counts = {};
  for (const item of items) counts[item[key]] = (counts[item[key]] ?? 0) + 1;
  return counts;
}

function compareCountMap(label, actual, expected, errors) {
  if (!expected || typeof expected !== "object") return void errors.push(`summary.${label} must be an object`);
  for (const k of new Set([...Object.keys(actual), ...Object.keys(expected)])) {
    if ((actual[k] ?? 0) !== (expected[k] ?? 0)) {
      errors.push(`summary.${label}.${k} (${expected[k] ?? 0}) != actual (${actual[k] ?? 0})`);
    }
  }
}

export function validateSkillInventoryData(data) {
  const errors = [];
  if (!data || typeof data !== "object" || !Array.isArray(data.skills) || !Array.isArray(data.bundles)) {
    return ["Inventory must contain bundles[] and skills[] arrays"];
  }
  if (!data.summary || typeof data.summary !== "object") errors.push("Inventory must contain summary object");
  if (data.bundles.length !== 12) errors.push(`Expected 12 bundles, found ${data.bundles.length}`);
  if (data.skills.length !== 120) errors.push(`Expected 120 skills, found ${data.skills.length}`);

  const bundleIds = new Set(data.bundles.map((b) => b.id));
  const skillById = new Map();
  const actualBundleCounts = new Map();
  for (const s of data.skills) {
    if (!s.id || typeof s.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id)) {
      errors.push(`Invalid skill id: ${String(s.id)}`);
    } else if (skillById.has(s.id)) {
      errors.push(`Duplicate skill id: ${s.id}`);
    } else {
      skillById.set(s.id, s);
    }
    if (!bundleIds.has(s.bundle)) errors.push(`${s.id}: unknown bundle '${s.bundle}'`);
    actualBundleCounts.set(s.bundle, (actualBundleCounts.get(s.bundle) ?? 0) + 1);
    if (!VALID_LAYERS.has(s.layer)) errors.push(`${s.id}: invalid layer '${s.layer}'`);
    if (!VALID_TYPES.has(s.skillType)) errors.push(`${s.id}: invalid skillType '${s.skillType}'`);
    if (!VALID_STRATEGIES.has(s.recommendedStrategy)) errors.push(`${s.id}: invalid strategy '${s.recommendedStrategy}'`);
    if (!VALID_PRIORITIES.has(s.implementationPriority)) errors.push(`${s.id}: invalid priority '${s.implementationPriority}'`);
    if (!VALID_RELEVANCE.has(s.technicalRelevance)) errors.push(`${s.id}: invalid technicalRelevance '${s.technicalRelevance}'`);

    for (const f of REQ_STRINGS) {
      if (typeof s[f] !== "string" || s[f].trim().length === 0) errors.push(`${s.id}: missing non-empty string field '${f}'`);
    }
    for (const f of REQ_ARRAYS) {
      if (!Array.isArray(s[f]) || s[f].length === 0) errors.push(`${s.id}: missing non-empty array field '${f}'`);
    }
    if (!Array.isArray(s.overlapWithOtherSkills)) errors.push(`${s.id}: overlapWithOtherSkills must be an array`);
    const isPermissive = ALLOWED_PERMISSIVE_LICENSES.has(s.applicableLicense);
    if (s.recommendedStrategy === "REUSE" || s.recommendedStrategy === "ADAPT") {
      if (!isPermissive) errors.push(`${s.id}: non-allowlisted license '${s.applicableLicense}' for ${s.recommendedStrategy}`);
      if (!/[0-9a-f]{40}/.test(s.sourceRevision)) errors.push(`${s.id}: ${s.recommendedStrategy} must cite a verified 40-char commit SHA`);
      if (s.platformSpecificAssumptions === AUTHOR_DEFAULT_PLAT) errors.push(`${s.id}: upstream ${s.recommendedStrategy} cannot use AUTHOR boilerplate platformSpecificAssumptions`);
    } else if (s.recommendedStrategy === "MERGE") {
      if (s.applicableLicense === "ORIGINAL_PENDING_GATE_A") {
        if (s.sourceRevision !== OFFICIAL_DOCS_REV) errors.push(`${s.id}: original MERGE must cite '${OFFICIAL_DOCS_REV}'`);
      } else {
        if (!isPermissive) errors.push(`${s.id}: non-allowlisted license '${s.applicableLicense}' for MERGE`);
        if (!/[0-9a-f]{40}/.test(s.sourceRevision)) errors.push(`${s.id}: upstream MERGE must cite a verified 40-char commit SHA`);
        if (s.platformSpecificAssumptions === AUTHOR_DEFAULT_PLAT) errors.push(`${s.id}: upstream MERGE cannot use AUTHOR boilerplate platformSpecificAssumptions`);
      }
    } else if (s.recommendedStrategy === "AUTHOR" && s.applicableLicense !== "ORIGINAL_PENDING_GATE_A" && !isPermissive) {
      errors.push(`${s.id}: invalid license '${s.applicableLicense}' for AUTHOR`);
    }
  }
  for (const s of data.skills) {
    if (s.recommendedStrategy === "MERGE") {
      const target = skillById.get(s.mergeTarget);
      if (!target || target.id === s.id) {
        errors.push(`${s.id}: MERGE requires valid distinct mergeTarget, got '${String(s.mergeTarget)}'`);
      } else if (["MERGE", "EXCLUDE", "LICENSE_BLOCKED"].includes(target.recommendedStrategy)) {
        errors.push(`${s.id}: chained or invalid MERGE target '${target.id}' (${target.recommendedStrategy})`);
      }
    } else if (s.mergeTarget !== null) {
      errors.push(`${s.id}: non-MERGE skill must have mergeTarget === null`);
    }
    if (Array.isArray(s.overlapWithOtherSkills)) {
      for (const ov of s.overlapWithOtherSkills) {
        if (!skillById.has(ov) || ov === s.id) errors.push(`${s.id}: invalid overlapWithOtherSkills entry '${String(ov)}'`);
      }
    }
  }
  let bundleSum = 0;
  for (const b of data.bundles) {
    const actual = actualBundleCounts.get(b.id) ?? 0;
    bundleSum += b.skillCount;
    if (actual !== b.skillCount) errors.push(`Bundle '${b.id}' skillCount (${b.skillCount}) != actual (${actual})`);
  }
  if (bundleSum !== data.skills.length) errors.push(`Bundle skillCount sum (${bundleSum}) != skills.length (${data.skills.length})`);
  if (data.summary && typeof data.summary === "object") {
    compareCountMap("strategyCounts", countBy(data.skills, "recommendedStrategy"), data.summary.strategyCounts, errors);
    compareCountMap("priorityCounts", countBy(data.skills, "implementationPriority"), data.summary.priorityCounts, errors);
    compareCountMap("typeCounts", countBy(data.skills, "skillType"), data.summary.typeCounts, errors);
    const distinct = data.skills.filter((s) => s.recommendedStrategy !== "MERGE").length;
    const v1Distinct = data.skills.filter((s) => s.implementationPriority === "V1_P0" || s.implementationPriority === "V1_P1").length;
    const v1Consolidated = data.skills.filter((s) => s.implementationPriority === "V1_CONSOLIDATED").length;
    if (data.summary.proposedDistinctSkillsAfterMerges !== distinct) errors.push("summary.proposedDistinctSkillsAfterMerges mismatch");
    if (data.summary.proposedV1DistinctSkills !== v1Distinct) errors.push("summary.proposedV1DistinctSkills mismatch");
    if (data.summary.proposedV1ConsolidatedSkills !== v1Consolidated) errors.push("summary.proposedV1ConsolidatedSkills mismatch");
  }
  return errors;
}

test("all required and present research/*.md documents use pure LF and stay under 200 lines", () => {
  const actualDocs = fs.readdirSync(RESEARCH_DIR).filter((name) => name.endsWith(".md"));
  for (const doc of REQUIRED_DOCS) {
    assert.equal(actualDocs.includes(doc), true, `Missing research doc: research/${doc}`);
  }
  for (const doc of actualDocs) {
    const buf = fs.readFileSync(path.join(RESEARCH_DIR, doc));
    assert.equal(hasCrlfBytes(buf), false, `CRLF detected in research/${doc}`);
    const lines = countLines(buf.toString("utf8"));
    assert.ok(lines > 10 && lines < 200, `research/${doc} has ${lines} lines (must be 11..199)`);
  }
});

test("research/skill-inventory.json covers 12 bundles and 120 valid skills with clean license/provenance rules", () => {
  assert.equal(fs.existsSync(INVENTORY_PATH), true, "Missing research/skill-inventory.json");
  const buf = fs.readFileSync(INVENTORY_PATH);
  assert.equal(hasCrlfBytes(buf), false, "CRLF detected in research/skill-inventory.json");
  const data = JSON.parse(buf.toString("utf8"));
  assert.deepEqual(validateSkillInventoryData(data), []);
  assert.equal(data.summary.totalBundles, 12);
  assert.equal(data.summary.totalProposedSkills, 120);
  assert.equal(data.summary.proposedDistinctSkillsAfterMerges, 107);
  assert.equal(data.summary.proposedV1DistinctSkills + data.summary.proposedV1ConsolidatedSkills, 30);
});

test("validateSkillInventoryData fails closed on license allowlist, chained MERGE, count skew, overlaps, and boilerplate", () => {
  const realData = JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8"));
  const badLicenses = ["CC-BY-SA-4.0", "Proprietary", "UNKNOWN", "ORIGINAL_PENDING_GATE_A"];
  for (const lic of badLicenses) {
    const c = structuredClone(realData);
    c.skills[0].applicableLicense = lic;
    assert.ok(validateSkillInventoryData(c).some((e) => e.includes(`non-allowlisted license '${lic}'`)), `Expected rejection of ${lic}`);
  }
  const clone = structuredClone(realData);
  clone.skills[1].id = clone.skills[0].id;
  clone.skills[0].sourceRevision = "unverified";
  clone.skills[0].platformSpecificAssumptions = AUTHOR_DEFAULT_PLAT;
  clone.skills[2].recommendedStrategy = "MERGE";
  clone.skills[2].mergeTarget = "architecture-decision";
  clone.skills[11].platformSpecificAssumptions = AUTHOR_DEFAULT_PLAT;
  clone.skills[4].overlapWithOtherSkills = ["nonexistent-skill", clone.skills[4].id];
  clone.bundles[0].skillCount = 11;
  clone.bundles[1].skillCount = 11;
  clone.summary.strategyCounts.AUTHOR = 99;
  const errors = validateSkillInventoryData(clone);
  assert.ok(errors.some((e) => e.includes("Duplicate skill id")));
  assert.ok(errors.some((e) => e.includes("must cite a verified 40-char commit SHA")));
  assert.ok(errors.some((e) => e.includes("upstream ADAPT cannot use AUTHOR boilerplate")));
  assert.ok(errors.some((e) => e.includes("upstream MERGE cannot use AUTHOR boilerplate")));
  assert.ok(errors.some((e) => e.includes("chained or invalid MERGE target 'architecture-decision'")));
  assert.ok(errors.some((e) => e.includes("invalid overlapWithOtherSkills entry 'nonexistent-skill'")));
  assert.ok(errors.some((e) => e.includes(`invalid overlapWithOtherSkills entry '${clone.skills[4].id}'`)));
  assert.ok(errors.some((e) => e.includes("Bundle 'core' skillCount (11) != actual (12)")));
  assert.ok(errors.some((e) => e.includes("summary.strategyCounts.AUTHOR")));
});
