import * as fs from "node:fs";
import * as path from "node:path";
import { lstatOrNull } from "../validator/path-safety.mjs";
import { readExistingManifest } from "./manifest.mjs";
import { loadToolkitCatalog } from "./resolve.mjs";
import { assertContainedPath, assertSafeTargetDir, sha256Buffer } from "./safety.mjs";

export function validateTarget(toolkitRoot, targetDir, { strictHashes = false } = {}) {
  const catalog = loadToolkitCatalog(toolkitRoot);
  const targetReal = assertSafeTargetDir(targetDir);
  const manifest = readExistingManifest(targetReal, ".agents/.antikit-manifest.json");
  if (!manifest.exists || !manifest.data) {
    throw new Error("Missing .agents/.antikit-manifest.json in target directory");
  }

  const errors = [];
  const warnings = [];
  const missingFiles = [];
  const modifiedFiles = [];

  const { destAbs: skillsRootAbs } = assertContainedPath(targetReal, ".agents/skills", { allowMissingLeaf: false });
  const rootEntries = fs.readdirSync(skillsRootAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of rootEntries) {
    const entryAbs = path.join(skillsRootAbs, entry.name);
    const st = lstatOrNull(entryAbs);
    if (st?.isSymbolicLink()) {
      errors.push(`Symlink or junction detected inside .agents/skills: ${entry.name}`);
      continue;
    }
    if (!st?.isDirectory()) continue;
    const subEntries = fs.readdirSync(entryAbs, { withFileTypes: true });
    for (const sub of subEntries) {
      const subAbs = path.join(entryAbs, sub.name);
      const subStat = lstatOrNull(subAbs);
      if (subStat?.isSymbolicLink()) {
        errors.push(`Symlink or junction detected inside .agents/skills/${entry.name}/${sub.name}`);
        continue;
      }
      if (sub.name === "references") continue;
      if (subStat?.isDirectory() && fs.existsSync(path.join(subAbs, "SKILL.md"))) {
        errors.push(`Nested 2-level skill directory rejected (Antigravity scans 1 level): .agents/skills/${entry.name}/${sub.name}`);
      }
    }
  }

  const installedSkills = Object.keys(manifest.data.skills).sort((a, b) => a.localeCompare(b));
  for (const skillId of installedSkills) {
    const record = manifest.data.skills[skillId];
    const checkRequiredDiskFile = (relFile, label) => {
      const fullRel = `.agents/skills/${skillId}/${relFile}`;
      try {
        const { destAbs } = assertContainedPath(targetReal, fullRel, { allowMissingLeaf: true });
        const st = lstatOrNull(destAbs);
        if (!st || !st.isFile()) {
          errors.push(`Installed skill '${skillId}' missing required ${label} on disk: ${fullRel}`);
        }
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
      }
    };
    checkRequiredDiskFile("SKILL.md", "SKILL.md");
    if (!record.files["SKILL.md"]) {
      warnings.push(`Skill '${skillId}' SKILL.md is user-preserved (unmanaged by AntiKit)`);
    }
    const catalogSkill = catalog.skillMap.get(skillId);
    if (catalogSkill?.license?.licenseFilePath) checkRequiredDiskFile("LICENSE.txt", "LICENSE.txt");
    if (catalogSkill?.license?.noticeFilePath) checkRequiredDiskFile("NOTICE.txt", "NOTICE.txt");

    for (const [relFile, expectedHash] of Object.entries(record.files)) {
      const destRel = `.agents/skills/${skillId}/${relFile}`;
      let destAbs;
      try {
        destAbs = assertContainedPath(targetReal, destRel, { allowMissingLeaf: true }).destAbs;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : String(err));
        continue;
      }
      const st = lstatOrNull(destAbs);
      if (!st || !st.isFile()) {
        missingFiles.push(destRel);
        errors.push(`Missing installed file: ${destRel}`);
        continue;
      }
      const actualHash = sha256Buffer(fs.readFileSync(destAbs));
      if (actualHash !== expectedHash) {
        modifiedFiles.push(destRel);
        const msg = `User-modified or drifted file: ${destRel}`;
        if (strictHashes) errors.push(msg);
        else warnings.push(msg);
      }
    }
  }

  return {
    ok: errors.length === 0,
    intact: errors.length === 0 && modifiedFiles.length === 0 && missingFiles.length === 0,
    targetDir: targetReal,
    profile: manifest.data.profile,
    installedBundles: manifest.data.installedBundles,
    installedSkills,
    missingFiles,
    modifiedFiles,
    warnings,
    errors,
  };
}
