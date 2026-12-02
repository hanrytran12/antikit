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
const ENUM_SETS = {
  originType: new Set(["ORIGINAL_ANTIKIT", "ORIGINAL_CONSOLIDATED", "UPSTREAM_ADAPTED", "UPSTREAM_CONSOLIDATED"]),
  layer: new Set(["L1_ENGINEERING", "L2_DOMAIN", "L3_TECHNOLOGY"]),
  skillType: new Set(["PROCESS", "KNOWLEDGE", "EVALUATION"]),
  recommendedStrategy: new Set(["REUSE", "ADAPT", "MERGE", "AUTHOR", "REWRITE", "EXCLUDE", "LICENSE_BLOCKED"]),
  implementationPriority: new Set(["V1_P0", "V1_P1", "V1_CONSOLIDATED", "V2_BACKLOG", "V3_BACKLOG"]),
  technicalRelevance: new Set(["HIGH", "MEDIUM", "LOW"])
};
const ALLOWED_LICENSES = new Set([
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
    if ((actual[k] ?? 0) !== (expected[k] ?? 0)) errors.push(`summary.${label}.${k} (${expected[k] ?? 0}) != actual (${actual[k] ?? 0})`);
  }
}

function validateSkillLicenseAndPath(s, canonicalPaths, errors) {
  const isPermissive = ALLOWED_LICENSES.has(s.applicableLicense);
  const platTrimmed = typeof s.platformSpecificAssumptions === "string" ? s.platformSpecificAssumptions.trim() : "";
  if (s.recommendedStrategy === "REUSE" || s.recommendedStrategy === "ADAPT") {
    if (!isPermissive) errors.push(`${s.id}: non-allowlisted license '${s.applicableLicense}' for ${s.recommendedStrategy}`);
    if (!/[0-9a-f]{40}/.test(s.sourceRevision)) errors.push(`${s.id}: ${s.recommendedStrategy} must cite a verified 40-char commit SHA`);
    if (platTrimmed === AUTHOR_DEFAULT_PLAT) errors.push(`${s.id}: upstream ${s.recommendedStrategy} cannot use AUTHOR boilerplate platformSpecificAssumptions`);
  } else if (s.recommendedStrategy === "MERGE") {
    if (s.originType === "ORIGINAL_CONSOLIDATED") {
      if (s.applicableLicense !== "Apache-2.0") errors.push(`${s.id}: original MERGE must use Apache-2.0`);
      if (s.sourceRevision !== OFFICIAL_DOCS_REV) errors.push(`${s.id}: original MERGE must cite '${OFFICIAL_DOCS_REV}'`);
    } else {
      if (!isPermissive) errors.push(`${s.id}: non-allowlisted license '${s.applicableLicense}' for MERGE`);
      if (!/[0-9a-f]{40}/.test(s.sourceRevision)) errors.push(`${s.id}: upstream MERGE must cite a verified 40-char commit SHA`);
      if (platTrimmed === AUTHOR_DEFAULT_PLAT) errors.push(`${s.id}: upstream MERGE cannot use AUTHOR boilerplate platformSpecificAssumptions`);
    }
  } else if (s.recommendedStrategy === "AUTHOR") {
    if (s.applicableLicense !== "Apache-2.0") errors.push(`${s.id}: original AUTHOR must use Apache-2.0`);
    if (s.sourceRevision !== OFFICIAL_DOCS_REV) errors.push(`${s.id}: original AUTHOR must cite '${OFFICIAL_DOCS_REV}'`);
  }
  const expectedPath = s.recommendedStrategy === "MERGE" ? null : `skills/${s.bundle}/${s.id}/SKILL.md`;
  if (s.canonicalPath !== expectedPath) errors.push(`${s.id}: canonicalPath '${String(s.canonicalPath)}' != '${String(expectedPath)}'`);
  else if (expectedPath && canonicalPaths.has(expectedPath)) errors.push(`Duplicate canonicalPath: ${expectedPath}`);
  else if (expectedPath) canonicalPaths.add(expectedPath);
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
  const canonicalPaths = new Set();
  const ownedCounts = new Map();
  const memberCounts = new Map();
  for (const s of data.skills) {
    if (!s.id || typeof s.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id)) errors.push(`Invalid skill id: ${String(s.id)}`);
    else if (skillById.has(s.id)) errors.push(`Duplicate skill id: ${s.id}`);
    else skillById.set(s.id, s);
    if (!bundleIds.has(s.bundle)) errors.push(`${s.id}: unknown bundle '${s.bundle}'`);
    ownedCounts.set(s.bundle, (ownedCounts.get(s.bundle) ?? 0) + 1);
    if (!Array.isArray(s.bundles) || !s.bundles.length || s.bundles[0] !== s.bundle || new Set(s.bundles).size !== s.bundles.length) {
      errors.push(`${s.id}: bundles[] must be unique, non-empty, and start with owner '${s.bundle}'`);
    } else for (const bId of s.bundles) {
      if (!bundleIds.has(bId)) errors.push(`${s.id}: unknown referenced bundle '${bId}'`);
      memberCounts.set(bId, (memberCounts.get(bId) ?? 0) + 1);
    }
    for (const [field, set] of Object.entries(ENUM_SETS)) if (!set.has(s[field])) errors.push(`${s.id}: invalid ${field} '${s[field]}'`);
    for (const f of REQ_STRINGS) if (typeof s[f] !== "string" || !s[f].trim()) errors.push(`${s.id}: missing non-empty string field '${f}'`);
    for (const f of REQ_ARRAYS) if (!Array.isArray(s[f]) || !s[f].length) errors.push(`${s.id}: missing non-empty array field '${f}'`);
    if (!Array.isArray(s.overlapWithOtherSkills)) errors.push(`${s.id}: overlapWithOtherSkills must be an array`);
    validateSkillLicenseAndPath(s, canonicalPaths, errors);
  }
  for (const s of data.skills) {
    if (s.recommendedStrategy === "MERGE") {
      const target = skillById.get(s.mergeTarget);
      if (!target || target.id === s.id) errors.push(`${s.id}: MERGE requires valid distinct mergeTarget, got '${String(s.mergeTarget)}'`);
      else if (["MERGE", "EXCLUDE", "LICENSE_BLOCKED"].includes(target.recommendedStrategy)) errors.push(`${s.id}: chained or invalid MERGE target '${target.id}' (${target.recommendedStrategy})`);
    } else if (s.mergeTarget !== null) errors.push(`${s.id}: non-MERGE skill must have mergeTarget === null`);
    if (Array.isArray(s.overlapWithOtherSkills)) for (const ov of s.overlapWithOtherSkills) {
      if (!skillById.has(ov) || ov === s.id) errors.push(`${s.id}: invalid overlapWithOtherSkills entry '${String(ov)}'`);
    }
  }
  let bundleSum = 0;
  for (const b of data.bundles) {
    bundleSum += b.skillCount;
    if ((ownedCounts.get(b.id) ?? 0) !== b.skillCount) errors.push(`Bundle '${b.id}' skillCount (${b.skillCount}) != actual (${ownedCounts.get(b.id) ?? 0})`);
    if ((memberCounts.get(b.id) ?? 0) !== b.bundleMemberCount) errors.push(`Bundle '${b.id}' bundleMemberCount (${b.bundleMemberCount}) != actual (${memberCounts.get(b.id) ?? 0})`);
  }
  if (bundleSum !== data.skills.length) errors.push(`Bundle skillCount sum (${bundleSum}) != skills.length (${data.skills.length})`);
  if (data.summary && typeof data.summary === "object") {
    if (data.summary.totalBundles !== data.bundles.length) errors.push("summary.totalBundles mismatch");
    if (data.summary.totalProposedSkills !== data.skills.length) errors.push("summary.totalProposedSkills mismatch");
    compareCountMap("strategyCounts", countBy(data.skills, "recommendedStrategy"), data.summary.strategyCounts, errors);
    compareCountMap("priorityCounts", countBy(data.skills, "implementationPriority"), data.summary.priorityCounts, errors);
    compareCountMap("typeCounts", countBy(data.skills, "skillType"), data.summary.typeCounts, errors);
    const distinct = data.skills.filter((s) => s.recommendedStrategy !== "MERGE").length;
    const v1Distinct = data.skills.filter((s) => s.implementationPriority === "V1_P0" || s.implementationPriority === "V1_P1").length;
    const v1Consolidated = data.skills.filter((s) => s.implementationPriority === "V1_CONSOLIDATED").length;
    if (data.summary.approvedDistinctSkills !== distinct) errors.push("summary.approvedDistinctSkills mismatch");
    if (data.summary.approvedV1DistinctSkills !== v1Distinct) errors.push("summary.approvedV1DistinctSkills mismatch");
    if (data.summary.approvedV1ConsolidatedSkills !== v1Consolidated) errors.push("summary.approvedV1ConsolidatedSkills mismatch");
  }
  return errors;
}

test("all required and present research/*.md documents use pure LF and stay under 200 lines", () => {
  const actualDocs = fs.readdirSync(RESEARCH_DIR).filter((name) => name.endsWith(".md"));
  for (const doc of REQUIRED_DOCS) assert.equal(actualDocs.includes(doc), true, `Missing research/${doc}`);
  for (const doc of actualDocs) {
    const buf = fs.readFileSync(path.join(RESEARCH_DIR, doc));
    assert.equal(hasCrlfBytes(buf), false, `CRLF detected in research/${doc}`);
    const lines = countLines(buf.toString("utf8"));
    assert.ok(lines > 10 && lines < 200, `research/${doc} has ${lines} lines (must be 11..199)`);
  }
});

test("research/skill-inventory.json matches Gate A reconciled counts and canonical security-review ownership", () => {
  const buf = fs.readFileSync(INVENTORY_PATH);
  assert.equal(hasCrlfBytes(buf), false);
  const data = JSON.parse(buf.toString("utf8"));
  assert.deepEqual(validateSkillInventoryData(data), []);
  assert.equal(data.repositoryLicense, "Apache-2.0");
  assert.equal(data.summary.approvedDistinctSkills, 113);
  assert.equal(data.summary.approvedV1DistinctSkills, 27);
  assert.equal(data.summary.approvedV1ConsolidatedSkills, 3);
  const sec = data.skills.find((s) => s.id === "security-review");
  assert.deepEqual(sec.bundles, ["security", "core"]);
  assert.equal(sec.canonicalPath, "skills/security/security-review/SKILL.md");
});

test("validateSkillInventoryData fails closed on license, trimmed boilerplate, AUTHOR rev, summary, bundles, and chained MERGE", () => {
  const realData = JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8"));
  for (const lic of ["CC-BY-SA-4.0", "Proprietary", "UNKNOWN", "ORIGINAL_PENDING_GATE_A"]) {
    const c = structuredClone(realData);
    c.skills[0].applicableLicense = lic;
    assert.ok(validateSkillInventoryData(c).some((e) => e.includes(`non-allowlisted license '${lic}'`)));
  }
  const clone = structuredClone(realData);
  clone.skills[1].id = clone.skills[0].id;
  clone.skills[0].sourceRevision = "unverified";
  clone.skills[0].platformSpecificAssumptions = `  ${AUTHOR_DEFAULT_PLAT}  `;
  clone.skills[2].sourceRevision = "unverified-author-rev";
  clone.skills[3].recommendedStrategy = "MERGE";
  clone.skills[3].mergeTarget = "content-script";
  clone.skills[4].overlapWithOtherSkills = ["nonexistent-skill", clone.skills[4].id];
  clone.skills[5].bundles = ["frontend", "core"];
  clone.skills[5].canonicalPath = "skills/wrong/path/SKILL.md";
  clone.bundles[0].skillCount = 11;
  clone.bundles[1].skillCount = 11;
  clone.summary.totalBundles = 99;
  clone.summary.totalProposedSkills = 999;
  const errors = validateSkillInventoryData(clone);
  for (const msg of [
    "Duplicate skill id", "upstream ADAPT cannot use AUTHOR boilerplate",
    "original AUTHOR must cite 'official-docs-2026-12-02'", "chained or invalid MERGE target 'content-script'",
    "invalid overlapWithOtherSkills entry 'nonexistent-skill'", "bundles[] must be unique",
    "canonicalPath 'skills/wrong/path/SKILL.md'", "Bundle 'core' skillCount (11) != actual (12)",
    "summary.totalBundles mismatch", "summary.totalProposedSkills mismatch"
  ]) assert.ok(errors.some((e) => e.includes(msg)), `Missing error containing: ${msg}`);
});
