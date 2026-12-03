import * as fs from "node:fs";
import { assertSafeRelativePath, lstatOrNull } from "../validator/path-safety.mjs";
import { assertContainedPath, SHA256_RE, sha256Buffer, SKILL_ID_RE } from "./safety.mjs";

export const MANIFEST_SCHEMA_VERSION = "1.0.0";
export const CONFLICTS_ROOT_REL = ".agents/.antikit-conflicts";

function isPlainObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

export function validateManifestObject(data) {
  if (!isPlainObject(data)) throw new Error("Invalid .antikit-manifest.json: root must be a JSON object");
  if (data.schemaVersion !== MANIFEST_SCHEMA_VERSION) {
    throw new Error(`Unsupported manifest schemaVersion: '${String(data.schemaVersion)}'`);
  }
  if (data.toolkitName !== "antikit") {
    throw new Error(`Invalid manifest toolkitName: '${String(data.toolkitName)}'`);
  }
  if (typeof data.toolkitVersion !== "string" || data.toolkitVersion.length === 0) {
    throw new Error("Invalid manifest toolkitVersion");
  }
  if (data.profile !== "standalone" && data.profile !== "harness") {
    throw new Error(`Invalid manifest profile: '${String(data.profile)}'`);
  }
  if (data.installRoot !== ".agents/skills") {
    throw new Error(`Invalid manifest installRoot: '${String(data.installRoot)}'`);
  }
  if (!Array.isArray(data.installedBundles) || data.installedBundles.some((b) => typeof b !== "string" || !SKILL_ID_RE.test(b))) {
    throw new Error("Invalid manifest installedBundles");
  }
  if (!isPlainObject(data.skills)) {
    throw new Error("Invalid manifest skills map");
  }

  for (const [skillId, entry] of Object.entries(data.skills)) {
    if (!SKILL_ID_RE.test(skillId)) throw new Error(`Unsafe skill ID in manifest: '${skillId}'`);
    if (!isPlainObject(entry)) throw new Error(`Invalid manifest entry for skill '${skillId}'`);
    if (typeof entry.version !== "string" || entry.version.length === 0) {
      throw new Error(`Invalid version in manifest for skill '${skillId}'`);
    }
    if (typeof entry.ownerBundle !== "string" || !SKILL_ID_RE.test(entry.ownerBundle)) {
      throw new Error(`Invalid ownerBundle in manifest for skill '${skillId}'`);
    }
    if (typeof entry.canonicalPath !== "string") {
      throw new Error(`Invalid canonicalPath in manifest for skill '${skillId}'`);
    }
    assertSafeRelativePath(entry.canonicalPath);
    if (!isPlainObject(entry.files) || Object.keys(entry.files).length === 0) {
      throw new Error(`Invalid files map in manifest for skill '${skillId}'`);
    }
    for (const [relFile, digest] of Object.entries(entry.files)) {
      assertSafeRelativePath(relFile);
      if (typeof digest !== "string" || !SHA256_RE.test(digest)) {
        throw new Error(`Invalid SHA-256 hash in manifest for '${skillId}/${relFile}'`);
      }
    }
  }
  return data;
}

export function readExistingManifest(targetReal, manifestRelPath) {
  const { destAbs } = assertContainedPath(targetReal, manifestRelPath, { allowMissingLeaf: true });
  const st = lstatOrNull(destAbs);
  if (!st) return { exists: false, absPath: destAbs, rawBuffer: null, data: null };
  if (!st.isFile()) throw new Error(`Expected regular file at ${manifestRelPath}`);
  const rawBuffer = fs.readFileSync(destAbs);
  let parsed;
  try {
    parsed = JSON.parse(rawBuffer.toString("utf8"));
  } catch (err) {
    throw new Error(`Malformed JSON in ${manifestRelPath}: ${err instanceof Error ? err.message : String(err)}`);
  }
  return { exists: true, absPath: destAbs, rawBuffer, data: validateManifestObject(parsed) };
}

export function classifyFileAction({ destAbs, srcSha256, recordedSha256, conflictPolicy }) {
  const st = lstatOrNull(destAbs);
  if (!st) {
    return { action: "create", currentSha256: null, reason: "destination does not exist" };
  }
  if (st.isSymbolicLink()) {
    throw new Error(`Symlink or junction rejected at destination: ${destAbs}`);
  }
  if (!st.isFile()) {
    throw new Error(`Non-file collision at destination: ${destAbs}`);
  }
  const currentSha256 = sha256Buffer(fs.readFileSync(destAbs));
  if (currentSha256 === srcSha256) {
    return { action: "unchanged", currentSha256, reason: "destination already matches source" };
  }
  if (recordedSha256 && currentSha256 === recordedSha256) {
    return { action: "update", currentSha256, reason: "managed file unchanged by user" };
  }
  const reason = recordedSha256
    ? "user modified AntiKit-managed file"
    : "pre-existing unmanaged file at destination";
  const action = conflictPolicy === "preserve-user-sidecar" ? "conflict-sidecar" : "conflict-skip";
  return { action, currentSha256, reason };
}

export function buildNextManifest({ existingManifest, toolkitVersion, profileId, resolvedBundles, skillFileRecords }) {
  const mergedBundles = new Set([
    ...(existingManifest?.installedBundles ?? []),
    ...resolvedBundles,
  ]);
  const nextSkills = {};
  if (existingManifest?.skills) {
    for (const [id, entry] of Object.entries(existingManifest.skills)) {
      nextSkills[id] = { ...entry, files: { ...entry.files } };
    }
  }
  for (const rec of skillFileRecords) {
    const existingFiles = existingManifest?.skills?.[rec.id]?.files ?? {};
    const files = {};
    for (const op of rec.operations) {
      if (op.action === "create" || op.action === "update" || op.action === "unchanged") {
        files[op.relToSkill] = op.srcSha256;
      } else if (existingFiles[op.relToSkill]) {
        files[op.relToSkill] = existingFiles[op.relToSkill];
      }
    }
    if (Object.keys(files).length > 0) {
      const sortedFiles = {};
      for (const key of Object.keys(files).sort((a, b) => a.localeCompare(b))) {
        sortedFiles[key] = files[key];
      }
      nextSkills[rec.id] = {
        version: rec.version,
        ownerBundle: rec.ownerBundle,
        canonicalPath: rec.canonicalPath,
        licenseSpdx: rec.licenseSpdx,
        files: sortedFiles,
      };
    }
  }

  const sortedSkills = {};
  for (const id of Object.keys(nextSkills).sort((a, b) => a.localeCompare(b))) {
    sortedSkills[id] = nextSkills[id];
  }

  return validateManifestObject({
    schemaVersion: MANIFEST_SCHEMA_VERSION,
    toolkitName: "antikit",
    toolkitVersion,
    profile: profileId,
    installRoot: ".agents/skills",
    installedBundles: [...mergedBundles].sort((a, b) => a.localeCompare(b)),
    skills: sortedSkills,
  });
}
