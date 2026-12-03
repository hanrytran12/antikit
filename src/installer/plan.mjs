import {
  buildNextManifest,
  classifyFileAction,
  CONFLICTS_ROOT_REL,
  readExistingManifest,
} from "./manifest.mjs";
import { loadToolkitCatalog, resolveSelection } from "./resolve.mjs";
import {
  assertContainedPath,
  assertNotProtected,
  assertSafeTargetDir,
  checkActiveReviewGuard,
  collectSkillSourceFiles,
} from "./safety.mjs";

export function buildPlanInternal(toolkitRoot, options = {}) {
  const catalog = loadToolkitCatalog(toolkitRoot);
  const selection = resolveSelection(catalog, {
    profileId: options.profileId ?? "standalone",
    bundleIds: options.bundleIds ?? [],
    skillIds: options.skillIds ?? [],
    conflictPolicy: options.conflictPolicy ?? null,
  });
  const targetReal = assertSafeTargetDir(options.targetDir);
  checkActiveReviewGuard(targetReal, selection.profile);

  const manifestRel = selection.profile.managedManifestPath;
  assertNotProtected(manifestRel, selection.profile);
  const existingManifest = readExistingManifest(targetReal, manifestRel);
  const installRootRel = selection.profile.defaultInstallRoot;

  const operations = [];
  const conflicts = [];
  const skillFileRecords = [];

  for (const skill of selection.resolvedSkills) {
    const sourceFiles = collectSkillSourceFiles(catalog.toolkitRoot, skill);
    const recordedFiles = existingManifest.data?.skills?.[skill.id]?.files ?? {};
    const skillOps = [];

    for (const src of sourceFiles) {
      const destRel = `${installRootRel}/${skill.id}/${src.relPath}`;
      assertNotProtected(destRel, selection.profile);
      const { destAbs } = assertContainedPath(targetReal, destRel, { allowMissingLeaf: true });
      const decision = classifyFileAction({
        destAbs,
        srcSha256: src.sha256,
        recordedSha256: recordedFiles[src.relPath] ?? null,
        conflictPolicy: selection.conflictPolicy,
      });

      let sidecarRel = null;
      let sidecarAbs = null;
      if (decision.action === "conflict-sidecar") {
        sidecarRel = `${CONFLICTS_ROOT_REL}/${skill.id}/${src.relPath}`;
        assertNotProtected(sidecarRel, selection.profile);
        sidecarAbs = assertContainedPath(targetReal, sidecarRel, { allowMissingLeaf: true }).destAbs;
      }

      const op = {
        skillId: skill.id,
        relToSkill: src.relPath,
        destRel,
        destAbs,
        sidecarRel,
        sidecarAbs,
        action: decision.action,
        reason: decision.reason,
        srcSha256: src.sha256,
        currentSha256: decision.currentSha256,
        bytes: src.bytes,
        buffer: src.buffer,
      };
      operations.push(op);
      skillOps.push(op);
      if (decision.action === "conflict-skip" || decision.action === "conflict-sidecar") {
        conflicts.push({
          skillId: skill.id,
          destRel,
          action: decision.action,
          sidecarRel,
          reason: decision.reason,
        });
      }
    }

    skillFileRecords.push({
      id: skill.id,
      version: skill.version,
      ownerBundle: skill.ownerBundle,
      canonicalPath: skill.canonicalPath,
      licenseSpdx: skill.license.spdx,
      operations: skillOps,
    });
  }

  const nextManifest = buildNextManifest({
    existingManifest: existingManifest.data,
    toolkitVersion: catalog.toolkitVersion,
    profileId: selection.profile.id,
    resolvedBundles: selection.resolvedBundles,
    skillFileRecords,
  });

  return { catalog, selection, targetReal, manifestRel, existingManifest, nextManifest, operations, conflicts };
}

export function summarizePlan(internal, mode, extra = {}) {
  const counts = { create: 0, update: 0, unchanged: 0, "conflict-skip": 0, "conflict-sidecar": 0 };
  for (const op of internal.operations) counts[op.action] += 1;
  return {
    ok: true,
    mode,
    targetDir: internal.targetReal,
    profile: internal.selection.profile.id,
    conflictPolicy: internal.selection.conflictPolicy,
    resolvedBundles: internal.selection.resolvedBundles,
    resolvedSkills: internal.selection.resolvedSkills.map((s) => s.id),
    deduplicatedSkills: internal.selection.deduplicatedSkills,
    contextFootprint: internal.selection.contextFootprint,
    manifestPath: internal.manifestRel,
    conflicts: internal.conflicts,
    summary: counts,
    operations: internal.operations.map(({ buffer: _buf, destAbs: _da, sidecarAbs: _sa, ...pub }) => pub),
    ...extra,
  };
}
