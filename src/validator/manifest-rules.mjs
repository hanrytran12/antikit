// Validates AntiKit bundle, profile, and eval-scenario manifest subsets.
// Aligned with schemas/{bundle,profile,eval-scenario}.schema.json.

import { isIntInRange, KEBAB_RE, SEMVER_RE, VALID_TYPES } from "./schema-rules.mjs";

const VALID_CONFLICT_POLICIES = new Set(["preserve-user-skip", "preserve-user-sidecar"]);
const REQUIRED_DIMENSIONS = [
  "skill-activation", "negative-activation", "instruction-following", "technical-correctness",
  "output-quality", "scope-compliance", "context-consumption", "harness-compatibility"
];
const REQUIRED_SECURITY_CONTROLS = [
  "rejectPathTraversal", "rejectSymlinkEscape", "enforceDestinationContainment",
  "verifyManifestHashes", "forbidUntrustedScriptExecution"
];

export function validateBundleData(bundle, expectedId, skillById, allBundleIds) {
  const errors = [];
  if (!bundle || typeof bundle !== "object") return [`Bundle '${expectedId}' must be an object`];
  if (!SEMVER_RE.test(String(bundle.schemaVersion ?? ""))) errors.push(`${expectedId}: schemaVersion must be SemVer`);
  if (bundle.id !== expectedId || !KEBAB_RE.test(String(bundle.id ?? ""))) errors.push(`${expectedId}: bundle id mismatch`);
  if (typeof bundle.name !== "string" || !bundle.name.trim()) errors.push(`${expectedId}: name required`);
  if (typeof bundle.description !== "string" || bundle.description.trim().length < 10) errors.push(`${expectedId}: description >= 10 chars required`);
  if (typeof bundle.v1Release !== "boolean") errors.push(`${expectedId}: v1Release must be boolean`);
  if (!Array.isArray(bundle.skills) || new Set(bundle.skills).size !== bundle.skills.length) {
    errors.push(`${expectedId}: skills[] must be a unique array`);
  } else {
    for (const sid of bundle.skills) {
      const entry = skillById.get(sid);
      if (!entry) errors.push(`${expectedId}: bundle skill '${sid}' is not registered in registry/skills.json`);
      else if (entry.status === "PLANNED" || entry.status === "RESEARCHED") errors.push(`${expectedId}: unimplemented skill '${sid}' cannot appear in bundle skills[]`);
      else if (!entry.bundles.includes(bundle.id)) errors.push(`${expectedId}: skill '${sid}' does not list bundle '${bundle.id}'`);
    }
  }
  if (bundle.plannedSkills !== undefined) {
    if (!Array.isArray(bundle.plannedSkills) || new Set(bundle.plannedSkills).size !== bundle.plannedSkills.length) {
      errors.push(`${expectedId}: plannedSkills must be a unique array`);
    } else {
      const activeSet = new Set(Array.isArray(bundle.skills) ? bundle.skills : []);
      for (const pid of bundle.plannedSkills) {
        if (!KEBAB_RE.test(String(pid))) errors.push(`${expectedId}: invalid plannedSkills id '${String(pid)}'`);
        if (activeSet.has(pid)) errors.push(`${expectedId}: skill '${pid}' cannot be in both skills[] and plannedSkills[]`);
      }
    }
  }
  if (!Array.isArray(bundle.requiredBundles) || new Set(bundle.requiredBundles).size !== bundle.requiredBundles.length) {
    errors.push(`${expectedId}: requiredBundles must be a unique array`);
  } else {
    for (const rb of bundle.requiredBundles) {
      if (rb === bundle.id || (allBundleIds && !allBundleIds.has(rb))) errors.push(`${expectedId}: invalid requiredBundles ref '${rb}'`);
    }
  }
  return errors;
}

export function validateProfileData(prof, expectedId) {
  const errors = [];
  if (!prof || typeof prof !== "object") return [`Profile '${expectedId}' must be an object`];
  if (!SEMVER_RE.test(String(prof.schemaVersion ?? ""))) errors.push(`${expectedId}: schemaVersion must be SemVer`);
  if (prof.id !== expectedId || !["standalone", "harness"].includes(prof.id)) errors.push(`${expectedId}: invalid profile id`);
  if (typeof prof.name !== "string" || !prof.name.trim()) errors.push(`${expectedId}: name required`);
  if (typeof prof.description !== "string" || prof.description.trim().length < 10) errors.push(`${expectedId}: description >= 10 chars required`);
  if (prof.defaultInstallRoot !== ".agents/skills") errors.push(`${expectedId}: defaultInstallRoot must be '.agents/skills'`);
  if (prof.optionalGlobalRoot !== undefined && prof.optionalGlobalRoot !== null && prof.optionalGlobalRoot !== "~/.gemini/config/skills") {
    errors.push(`${expectedId}: invalid optionalGlobalRoot '${String(prof.optionalGlobalRoot)}'`);
  }
  if (prof.managedManifestPath !== ".agents/.antikit-manifest.json") errors.push(`${expectedId}: managedManifestPath mismatch`);
  if (prof.forbidRootRuleMutation !== true) errors.push(`${expectedId}: forbidRootRuleMutation must be true`);
  if (typeof prof.activeReviewGuard !== "boolean") errors.push(`${expectedId}: activeReviewGuard must be boolean`);
  if (!VALID_CONFLICT_POLICIES.has(prof.conflictPolicy)) errors.push(`${expectedId}: invalid conflictPolicy '${String(prof.conflictPolicy)}'`);
  if (!Array.isArray(prof.protectedPaths) || new Set(prof.protectedPaths).size !== prof.protectedPaths.length) {
    errors.push(`${expectedId}: protectedPaths must be a unique array`);
  }
  if (prof.id === "harness") {
    if (prof.activeReviewGuard !== true) errors.push("harness profile must enable activeReviewGuard");
    if (!Array.isArray(prof.protectedPaths) || prof.protectedPaths.length === 0) errors.push("harness profile must list protectedPaths");
  }
  const sc = prof.securityControls ?? {};
  for (const k of REQUIRED_SECURITY_CONTROLS) {
    if (sc[k] !== true) errors.push(`${expectedId}: securityControls.${k} must be true`);
  }
  return errors;
}

export function validateEvalScenarioData(sc) {
  const errors = [];
  if (!sc || typeof sc !== "object") return ["Scenario must be a JSON object"];
  if (!/^eval-[a-z0-9-]+$/.test(String(sc.scenarioId ?? ""))) errors.push("Invalid scenarioId");
  if (!KEBAB_RE.test(String(sc.skillId ?? ""))) errors.push("Invalid skillId");
  if (!VALID_TYPES.has(sc.skillType)) errors.push("Invalid skillType");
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
    for (const reqKind of ["positive", "negative", "harness-governance"]) if (!kinds.has(reqKind)) errors.push(`Missing ${reqKind} case`);
    for (const c of sc.cases) {
      if (c.kind === "positive" && c.expectedActivation !== true) errors.push(`${c.id}: positive case must expect activation=true`);
      if (c.kind === "negative" && c.expectedActivation !== false) errors.push(`${c.id}: negative case must expect activation=false`);
      if (!Array.isArray(c.expectedBehaviors) || !c.expectedBehaviors.length) errors.push(`${c.id}: missing expectedBehaviors`);
      if (!Array.isArray(c.forbiddenBehaviors) || !c.forbiddenBehaviors.length) errors.push(`${c.id}: missing forbiddenBehaviors`);
    }
  }
  const cb = sc.contextBudgetChecks;
  if (!cb || !isIntInRange(cb.maxDescriptionChars, 1, 1024) || !isIntInRange(cb.maxSkillLines, 1, 499) || !isIntInRange(cb.maxSkillBytes, 1, 20000) || typeof cb.requireOnDemandReferences !== "boolean") {
    errors.push("contextBudgetChecks violates integer or Antigravity/AntiKit hard ceilings");
  }
  return errors;
}
