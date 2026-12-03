// Validates the AntiKit registry metadata subset (aligned with schemas/skill-registry.schema.json).
// Intentionally zero-dependency rather than a general-purpose JSON Schema Draft 2020-12 engine.

export const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SEMVER_RE = /^[0-9]+\.[0-9]+\.[0-9]+$/;
export const VALID_TYPES = new Set(["PROCESS", "KNOWLEDGE", "EVALUATION"]);

const DATE_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const SHA40_RE = /[0-9a-f]{40}/;
const OFFICIAL_REV_RE = /^official-docs-[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const ALLOWED_SPDX = new Set([
  "Apache-2.0", "MIT", "MIT / Apache-2.0", "Apache-2.0 / MIT", "BSD-2-Clause", "BSD-3-Clause", "ISC"
]);
const ORIGIN_FOR_STRATEGY = { AUTHOR: "ORIGINAL_ANTIKIT", REUSE: "UPSTREAM_REUSED", ADAPT: "UPSTREAM_ADAPTED" };
const VALID_LAYERS = new Set(["L1_ENGINEERING", "L2_DOMAIN", "L3_TECHNOLOGY"]);
const VALID_PRIORITIES = new Set(["V1_P0", "V1_P1", "V2_BACKLOG", "V3_BACKLOG"]);
const VALID_STATUSES = new Set([
  "PLANNED", "RESEARCHED", "IMPLEMENTED", "STATIC_VALIDATED",
  "EVALUATION_PENDING", "EVALUATED", "RELEASE_READY", "BLOCKED", "DEPRECATED"
]);

export function isIntInRange(val, min, max) {
  return Number.isInteger(val) && val >= min && val <= max;
}

export function detectCycles(adjacencyMap, label) {
  const errors = [];
  const state = new Map();
  function dfs(node, trail) {
    state.set(node, 1);
    for (const next of adjacencyMap.get(node) ?? []) {
      const st = state.get(next) ?? 0;
      if (st === 1) errors.push(`${label} cycle detected: ${[...trail, next].join(" -> ")}`);
      else if (st === 0 && adjacencyMap.has(next)) dfs(next, [...trail, next]);
    }
    state.set(node, 2);
  }
  for (const node of adjacencyMap.keys()) {
    if ((state.get(node) ?? 0) === 0) dfs(node, [node]);
  }
  return errors;
}

function validateSkillOriginAndLicense(s, errors) {
  const expectedOrigin = ORIGIN_FOR_STRATEGY[s.strategy];
  if (!expectedOrigin) return void errors.push(`${s.id}: invalid strategy '${String(s.strategy)}'`);
  const orig = s.origin;
  const lic = s.license;
  if (!orig || typeof orig !== "object") return void errors.push(`${s.id}: missing origin object`);
  if (!lic || typeof lic !== "object") return void errors.push(`${s.id}: missing license object`);
  if (orig.originType !== expectedOrigin) errors.push(`${s.id}: originType '${orig.originType}' must be '${expectedOrigin}' for ${s.strategy}`);
  if (!Array.isArray(orig.repositories) || !orig.repositories.length || orig.repositories.some((r) => typeof r !== "string" || !r.trim())) {
    errors.push(`${s.id}: origin.repositories must be non-empty strings`);
  }
  if (!Array.isArray(orig.sourcePaths) || !orig.sourcePaths.length || orig.sourcePaths.some((p) => typeof p !== "string" || !p.trim())) {
    errors.push(`${s.id}: origin.sourcePaths must be non-empty strings`);
  }
  if (!Array.isArray(orig.modificationsSummary)) errors.push(`${s.id}: origin.modificationsSummary must be an array`);
  if (!ALLOWED_SPDX.has(lic.spdx)) errors.push(`${s.id}: non-allowlisted SPDX license '${String(lic.spdx)}'`);
  const expLicPath = `skills/${s.ownerBundle}/${s.id}/LICENSE.txt`;
  const expNoticePath = `skills/${s.ownerBundle}/${s.id}/NOTICE.txt`;
  if (s.strategy === "AUTHOR") {
    if (lic.spdx !== "Apache-2.0") errors.push(`${s.id}: original AUTHOR skill must use Apache-2.0`);
    if (!OFFICIAL_REV_RE.test(String(orig.revision ?? "").trim())) errors.push(`${s.id}: AUTHOR origin.revision must match official-docs-YYYY-MM-DD`);
    if (lic.licenseFilePath !== null) errors.push(`${s.id}: AUTHOR licenseFilePath must be null`);
    if (lic.noticeFilePath !== null) errors.push(`${s.id}: AUTHOR noticeFilePath must be null`);
  } else {
    if (!SHA40_RE.test(String(orig.revision ?? ""))) errors.push(`${s.id}: ${s.strategy} origin.revision must cite a 40-char commit SHA`);
    if (lic.preserveUpstreamLicense !== true) errors.push(`${s.id}: ${s.strategy} must set preserveUpstreamLicense=true`);
    if (lic.attributionRequired !== true) errors.push(`${s.id}: ${s.strategy} must set attributionRequired=true`);
    if (lic.licenseFilePath !== expLicPath) errors.push(`${s.id}: ${s.strategy} licenseFilePath must be '${expLicPath}'`);
    if (s.strategy === "ADAPT") {
      if (!Array.isArray(orig.modificationsSummary) || !orig.modificationsSummary.length || orig.modificationsSummary.some((m) => typeof m !== "string" || !m.trim())) {
        errors.push(`${s.id}: ADAPT requires non-empty non-whitespace modificationsSummary`);
      }
      if (lic.noticeFilePath !== expNoticePath) errors.push(`${s.id}: ADAPT noticeFilePath must be '${expNoticePath}'`);
    } else if (lic.noticeFilePath !== null && lic.noticeFilePath !== expNoticePath) {
      errors.push(`${s.id}: REUSE noticeFilePath must be null or '${expNoticePath}'`);
    }
  }
}

export function validateRegistryData(reg) {
  const errors = [];
  if (!reg || typeof reg !== "object" || !Array.isArray(reg.skills)) return ["Registry must be an object with skills[]"];
  if (!SEMVER_RE.test(String(reg.schemaVersion ?? ""))) errors.push("Registry schemaVersion must be SemVer");
  if (reg.repositoryLicense !== "Apache-2.0") errors.push("Registry repositoryLicense must be 'Apache-2.0'");
  if (!DATE_RE.test(String(reg.updatedAt ?? ""))) errors.push("Registry updatedAt must be YYYY-MM-DD");

  const skillById = new Map();
  const paths = new Set();
  const seenIds = [];
  for (const s of reg.skills) {
    if (!s || typeof s !== "object" || !KEBAB_RE.test(String(s.id ?? "")) || s.id.length > 64) {
      errors.push(`Invalid skill id: ${String(s?.id)}`);
      continue;
    }
    if (seenIds.length > 0 && seenIds[seenIds.length - 1].localeCompare(s.id) > 0) {
      errors.push(`Registry skills[] must be deterministically sorted by id ('${s.id}' after '${seenIds[seenIds.length - 1]}')`);
    }
    seenIds.push(s.id);
    if (skillById.has(s.id)) errors.push(`Duplicate skill id: ${s.id}`);
    else skillById.set(s.id, s);
    if (!SEMVER_RE.test(String(s.version ?? ""))) errors.push(`${s.id}: version must be SemVer`);
    if (!KEBAB_RE.test(String(s.ownerBundle ?? ""))) errors.push(`${s.id}: invalid ownerBundle`);
    if (!Array.isArray(s.bundles) || !s.bundles.length || s.bundles[0] !== s.ownerBundle || new Set(s.bundles).size !== s.bundles.length || s.bundles.some((b) => !KEBAB_RE.test(String(b ?? "")))) {
      errors.push(`${s.id}: bundles[] must be unique valid kebab-case IDs starting with ownerBundle`);
    }
    const expPath = `skills/${s.ownerBundle}/${s.id}/SKILL.md`;
    if (s.canonicalPath !== expPath) errors.push(`${s.id}: canonicalPath must be '${expPath}'`);
    else if (paths.has(expPath)) errors.push(`Duplicate canonicalPath: ${expPath}`);
    else paths.add(expPath);
    if (!VALID_LAYERS.has(s.layer)) errors.push(`${s.id}: invalid layer '${String(s.layer)}'`);
    if (!VALID_TYPES.has(s.skillType)) errors.push(`${s.id}: invalid skillType '${String(s.skillType)}'`);
    if (!VALID_PRIORITIES.has(s.priority)) errors.push(`${s.id}: invalid priority '${String(s.priority)}'`);
    if (!VALID_STATUSES.has(s.status)) errors.push(`${s.id}: invalid status '${String(s.status)}'`);
    validateSkillOriginAndLicense(s, errors);

    const cb = s.contextBudget;
    if (!cb || !isIntInRange(cb.descriptionChars, 1, 1024) || !isIntInRange(cb.skillLines, 1, 499) || !isIntInRange(cb.skillBytes, 1, 20000) || !isIntInRange(cb.referenceCount, 0, 100) || !isIntInRange(cb.totalReferenceBytes, 0, 200000)) {
      errors.push(`${s.id}: contextBudget violates integer or ceiling constraints`);
    }
    const comp = s.compatibility;
    if (!comp || !["DOCS_VERIFIED", "RUNTIME_VERIFIED", "UNKNOWN"].includes(comp.antigravity) || typeof comp.harnessCompatible !== "boolean" || typeof comp.modelAgnostic !== "boolean" || typeof comp.requiresScripts !== "boolean") {
      errors.push(`${s.id}: invalid compatibility metadata`);
    }
    const ev = s.evaluation;
    if (!ev || !["NOT_RUN", "PASS", "FAIL"].includes(ev.staticStatus) || !["NOT_RUN", "BLOCKED", "PASS", "FAIL"].includes(ev.behavioralStatus)) {
      errors.push(`${s.id}: invalid evaluation metadata`);
    } else {
      if (ev.scenarioPath !== null && !/^evals\/scenarios\/[a-z0-9-]+\.json$/.test(String(ev.scenarioPath ?? ""))) {
        errors.push(`${s.id}: evaluation.scenarioPath must be null or evals/scenarios/<id>.json`);
      }
      if (ev.lastEvaluatedAt !== null && (typeof ev.lastEvaluatedAt !== "string" || !ev.lastEvaluatedAt.trim())) {
        errors.push(`${s.id}: evaluation.lastEvaluatedAt must be null or non-empty string`);
      }
    }
    if ((s.status === "STATIC_VALIDATED" || s.status === "EVALUATION_PENDING") && ev?.staticStatus !== "PASS") {
      errors.push(`${s.id}: ${s.status} requires staticStatus='PASS'`);
    }
    if (s.status === "EVALUATED" && (ev?.staticStatus !== "PASS" || ev?.behavioralStatus !== "PASS")) errors.push(`${s.id}: EVALUATED requires static PASS and behavioral PASS`);
    if (s.status === "RELEASE_READY" && (ev?.staticStatus !== "PASS" || ev?.behavioralStatus !== "PASS" || comp?.antigravity !== "RUNTIME_VERIFIED")) {
      errors.push(`${s.id}: RELEASE_READY requires static PASS, behavioral PASS, and RUNTIME_VERIFIED`);
    }
    if (!Array.isArray(s.requiredSkills) || !Array.isArray(s.relatedSkills)) errors.push(`${s.id}: requiredSkills and relatedSkills must be arrays`);
    else if (new Set(s.requiredSkills).size !== s.requiredSkills.length || new Set(s.relatedSkills).size !== s.relatedSkills.length) {
      errors.push(`${s.id}: requiredSkills and relatedSkills must not contain duplicates`);
    }
    if (s.absorbedCapabilities !== undefined) {
      if (!Array.isArray(s.absorbedCapabilities)) {
        errors.push(`${s.id}: absorbedCapabilities must be an array`);
      } else {
        const capIds = new Set();
        for (const cap of s.absorbedCapabilities) {
          if (!cap || typeof cap !== "object" || typeof cap.capabilityId !== "string" || cap.capabilityId.length > 64 || !KEBAB_RE.test(cap.capabilityId)) {
            errors.push(`${s.id}: absorbedCapabilities entry requires valid kebab-case capabilityId`);
            continue;
          }
          if (capIds.has(cap.capabilityId)) errors.push(`${s.id}: duplicate absorbedCapability '${cap.capabilityId}'`);
          capIds.add(cap.capabilityId);
          if (typeof cap.referencePath !== "string" || !/^references\/[a-z0-9][a-z0-9._-]*\.md$/.test(cap.referencePath)) {
            errors.push(`${s.id}: absorbedCapability '${cap.capabilityId}' has invalid referencePath '${String(cap.referencePath)}'`);
          }
          if (typeof cap.loadCondition !== "string" || cap.loadCondition.trim().length < 10) {
            errors.push(`${s.id}: absorbedCapability '${cap.capabilityId}' requires loadCondition (>= 10 chars)`);
          }
        }
      }
    }
  }
  const reqGraph = new Map();
  for (const s of skillById.values()) {
    const reqs = Array.isArray(s.requiredSkills) ? s.requiredSkills : [];
    for (const r of reqs) {
      if (!skillById.has(r) || r === s.id) errors.push(`${s.id}: invalid requiredSkills reference '${String(r)}'`);
    }
    for (const rel of Array.isArray(s.relatedSkills) ? s.relatedSkills : []) {
      if (!KEBAB_RE.test(String(rel)) || rel === s.id) errors.push(`${s.id}: invalid relatedSkills entry '${String(rel)}'`);
    }
    reqGraph.set(s.id, reqs);
  }
  errors.push(...detectCycles(reqGraph, "requiredSkills"));
  return errors;
}
