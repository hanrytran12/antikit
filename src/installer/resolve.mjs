import * as fs from "node:fs";
import * as path from "node:path";
import { readSafeUtf8File } from "../validator/path-safety.mjs";
import { assertSafeTargetDir, assertValidId } from "./safety.mjs";

const VALID_CONFLICT_POLICIES = new Set(["preserve-user-skip", "preserve-user-sidecar"]);

function readJsonFilesInDir(toolkitReal, relDir) {
  const absDir = path.join(toolkitReal, relDir);
  if (!fs.existsSync(absDir)) throw new Error(`Missing toolkit directory: ${relDir}`);
  const names = fs
    .readdirSync(absDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
  return names.map((name) => {
    const { text } = readSafeUtf8File(toolkitReal, `${relDir}/${name}`);
    return JSON.parse(text);
  });
}

export function loadToolkitCatalog(toolkitRoot) {
  const toolkitReal = assertSafeTargetDir(toolkitRoot);
  const pkg = JSON.parse(readSafeUtf8File(toolkitReal, "package.json").text);
  const registry = JSON.parse(readSafeUtf8File(toolkitReal, "registry/skills.json").text);
  const bundles = readJsonFilesInDir(toolkitReal, "bundles");
  const profiles = readJsonFilesInDir(toolkitReal, "profiles");

  if (!Array.isArray(registry?.skills)) {
    throw new Error("Invalid registry/skills.json: missing skills array");
  }

  const skillMap = new Map();
  for (const skill of registry.skills) {
    assertValidId(skill?.id, "skill");
    skillMap.set(skill.id, skill);
  }
  const bundleMap = new Map();
  for (const bundle of bundles) {
    assertValidId(bundle?.id, "bundle");
    bundleMap.set(bundle.id, bundle);
  }
  const profileMap = new Map();
  for (const profile of profiles) {
    assertValidId(profile?.id, "profile");
    profileMap.set(profile.id, profile);
  }

  return {
    toolkitRoot: toolkitReal,
    toolkitVersion: typeof pkg.version === "string" ? pkg.version : "0.0.0",
    skills: [...registry.skills].sort((a, b) => a.id.localeCompare(b.id)),
    skillMap,
    bundles: [...bundles].sort((a, b) => a.id.localeCompare(b.id)),
    bundleMap,
    profiles: [...profiles].sort((a, b) => a.id.localeCompare(b.id)),
    profileMap,
  };
}

export function listCatalog(toolkitRoot) {
  const catalog = loadToolkitCatalog(toolkitRoot);
  return {
    toolkitVersion: catalog.toolkitVersion,
    skillCount: catalog.skills.length,
    bundleCount: catalog.bundles.length,
    profiles: catalog.profiles.map((p) => ({
      id: p.id,
      name: p.name,
      defaultInstallRoot: p.defaultInstallRoot,
      conflictPolicy: p.conflictPolicy,
      activeReviewGuard: p.activeReviewGuard,
    })),
    bundles: catalog.bundles.map((b) => ({
      id: b.id,
      name: b.name,
      skillCount: b.skills.length,
      requiredBundles: b.requiredBundles,
      skills: b.skills,
    })),
    skills: catalog.skills.map((s) => ({
      id: s.id,
      version: s.version,
      ownerBundle: s.ownerBundle,
      bundles: s.bundles,
      licenseSpdx: s.license.spdx,
      descriptionChars: s.contextBudget.descriptionChars,
      skillBytes: s.contextBudget.skillBytes,
    })),
  };
}

export function resolveSelection(catalog, {
  profileId = "standalone",
  bundleIds = [],
  skillIds = [],
  conflictPolicy = null,
} = {}) {
  assertValidId(profileId, "profile");
  const profile = catalog.profileMap.get(profileId);
  if (!profile) {
    throw new Error(`Unknown profile '${profileId}'. Available: ${[...catalog.profileMap.keys()].join(", ")}`);
  }

  const effectiveConflict = conflictPolicy ?? profile.conflictPolicy;
  if (!VALID_CONFLICT_POLICIES.has(effectiveConflict)) {
    throw new Error(`Invalid conflict policy '${String(effectiveConflict)}'`);
  }

  if (bundleIds.length === 0 && skillIds.length === 0) {
    throw new Error("At least one bundle (--bundles) or skill (--skills) must be specified");
  }

  const resolvedBundleSet = new Set();
  const visitingBundles = new Set();

  function addBundle(id) {
    assertValidId(id, "bundle");
    if (resolvedBundleSet.has(id)) return;
    if (visitingBundles.has(id)) throw new Error(`Circular requiredBundles cycle detected at '${id}'`);
    const bundle = catalog.bundleMap.get(id);
    if (!bundle) throw new Error(`Unknown bundle '${id}'`);
    visitingBundles.add(id);
    for (const req of bundle.requiredBundles ?? []) addBundle(req);
    visitingBundles.delete(id);
    resolvedBundleSet.add(id);
  }

  for (const id of bundleIds) addBundle(id);

  const bundleSourceCount = new Map();
  const initialSkillIds = new Set();
  for (const bId of resolvedBundleSet) {
    const bundle = catalog.bundleMap.get(bId);
    for (const sId of bundle.skills ?? []) {
      initialSkillIds.add(sId);
      bundleSourceCount.set(sId, (bundleSourceCount.get(sId) ?? 0) + 1);
    }
  }
  for (const sId of skillIds) {
    assertValidId(sId, "skill");
    initialSkillIds.add(sId);
  }

  const resolvedSkillSet = new Set();
  const visitingSkills = new Set();

  function addSkill(id) {
    assertValidId(id, "skill");
    if (resolvedSkillSet.has(id)) return;
    if (visitingSkills.has(id)) throw new Error(`Circular requiredSkills cycle detected at '${id}'`);
    const skill = catalog.skillMap.get(id);
    if (!skill) throw new Error(`Unknown or unimplemented skill '${id}'`);
    visitingSkills.add(id);
    for (const req of skill.requiredSkills ?? []) addSkill(req);
    visitingSkills.delete(id);
    resolvedSkillSet.add(id);
  }

  for (const sId of initialSkillIds) addSkill(sId);

  const resolvedBundles = [...resolvedBundleSet].sort((a, b) => a.localeCompare(b));
  const resolvedSkills = [...resolvedSkillSet]
    .sort((a, b) => a.localeCompare(b))
    .map((id) => catalog.skillMap.get(id));

  const deduplicatedSkills = [...bundleSourceCount.entries()]
    .filter(([, count]) => count > 1)
    .map(([id]) => id)
    .sort((a, b) => a.localeCompare(b));

  const totalDescriptionChars = resolvedSkills.reduce((acc, s) => acc + s.contextBudget.descriptionChars, 0);
  const totalSkillBytes = resolvedSkills.reduce((acc, s) => acc + s.contextBudget.skillBytes, 0);

  return {
    profile,
    conflictPolicy: effectiveConflict,
    resolvedBundles,
    resolvedSkills,
    deduplicatedSkills,
    contextFootprint: {
      skillCount: resolvedSkills.length,
      totalDescriptionChars,
      estimatedDescriptionTokens: Math.ceil(totalDescriptionChars / 4),
      totalSkillBytes,
    },
  };
}
