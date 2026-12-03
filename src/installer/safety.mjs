import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  assertSafeRelativePath,
  hasCrlfBytes,
  isWithinRoot,
  lstatOrNull,
} from "../validator/path-safety.mjs";

const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/;
const ROOT_RULE_PATHS = ["AGENTS.md", "ANTIGRAVITY.md", "GEMINI.md", ".agents/rules/**"];
const REVIEW_BLOCKED_PHASES = new Set(["awaiting_review", "under_review", "quality_gate", "checkpointed"]);
const TEXT_EXTS = new Set([".md", ".txt", ".json", ".yaml", ".yml"]);

export const SKILL_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SHA256_RE = /^sha256:[0-9a-f]{64}$/;

export function sha256Buffer(buffer) {
  return `sha256:${crypto.createHash("sha256").update(buffer).digest("hex")}`;
}

export function assertValidId(value, label) {
  if (typeof value !== "string" || !SKILL_ID_RE.test(value)) {
    throw new Error(`Invalid ${label} identifier: '${String(value)}'`);
  }
  return value;
}

export function assertSafeTargetDir(targetDir) {
  if (typeof targetDir !== "string" || targetDir.trim().length === 0 || CONTROL_CHAR_RE.test(targetDir)) {
    throw new Error(`Invalid target directory: '${String(targetDir)}'`);
  }
  const resolved = path.resolve(targetDir);
  const st = lstatOrNull(resolved);
  if (!st) throw new Error(`Target directory does not exist: ${targetDir}`);
  if (st.isSymbolicLink()) throw new Error(`Symlink or junction rejected for target directory: ${targetDir}`);
  if (!st.isDirectory()) throw new Error(`Target path is not a directory: ${targetDir}`);
  return fs.realpathSync(resolved);
}

export function assertContainedPath(rootReal, relPath, { allowMissingLeaf = true } = {}) {
  const safeRel = assertSafeRelativePath(relPath);
  const segments = safeRel.split("/");
  let current = rootReal;
  for (let i = 0; i < segments.length; i += 1) {
    current = path.join(current, segments[i]);
    const st = lstatOrNull(current);
    if (!st) {
      if (!allowMissingLeaf) throw new Error(`Missing required path inside root: ${safeRel}`);
      break;
    }
    if (st.isSymbolicLink()) {
      throw new Error(`Symlink or junction rejected along path: ${safeRel}`);
    }
    if (i < segments.length - 1 && !st.isDirectory()) {
      throw new Error(`Non-directory component along path: ${safeRel}`);
    }
    const realCurrent = fs.realpathSync(current);
    if (!isWithinRoot(rootReal, realCurrent)) {
      throw new Error(`Resolved path escapes root directory: ${safeRel}`);
    }
  }
  const destAbs = path.resolve(rootReal, ...segments);
  if (!isWithinRoot(rootReal, destAbs)) {
    throw new Error(`Destination path escapes root directory: ${safeRel}`);
  }
  return { safeRel, destAbs };
}

function normCase(str) {
  return process.platform === "win32" ? str.toLowerCase() : str;
}

export function isProtectedPath(relPath, protectedPatterns) {
  const safeRel = assertSafeRelativePath(relPath);
  const relNorm = normCase(safeRel);
  for (const rawPattern of protectedPatterns) {
    const pattern = normCase(rawPattern);
    if (pattern.endsWith("/**")) {
      const prefix = pattern.slice(0, -3);
      if (relNorm === prefix || relNorm.startsWith(`${prefix}/`)) return true;
    } else if (relNorm === pattern) {
      return true;
    }
  }
  return false;
}

export function assertNotProtected(relPath, profile) {
  const patterns = [...(profile.protectedPaths ?? [])];
  if (profile.forbidRootRuleMutation) {
    patterns.push(...ROOT_RULE_PATHS);
  }
  if (isProtectedPath(relPath, patterns)) {
    throw new Error(`Refusing to modify protected path under profile '${profile.id}': ${relPath}`);
  }
}

export function checkActiveReviewGuard(targetReal, profile) {
  if (!profile.activeReviewGuard) return { blocked: false, reasons: [] };
  const reasons = [];

  const runtimeCheck = assertContainedPath(targetReal, ".harness/runtime-state.json", { allowMissingLeaf: true });
  const runtimeStat = lstatOrNull(runtimeCheck.destAbs);
  if (runtimeStat) {
    if (!runtimeStat.isFile()) throw new Error("Expected regular file at .harness/runtime-state.json");
    let state;
    try {
      state = JSON.parse(fs.readFileSync(runtimeCheck.destAbs, "utf8"));
    } catch (err) {
      throw new Error(`Corrupt .harness/runtime-state.json blocked installation: ${err instanceof Error ? err.message : String(err)}`);
    }
    const phase = state?.activeRun?.phase;
    if (typeof phase === "string" && REVIEW_BLOCKED_PHASES.has(phase)) {
      reasons.push(`activeRun.phase='${phase}' (feature '${state.activeRun.featureId ?? "unknown"}')`);
    }
  }

  const featCheck = assertContainedPath(targetReal, "feature_list.json", { allowMissingLeaf: true });
  const featStat = lstatOrNull(featCheck.destAbs);
  if (featStat) {
    if (!featStat.isFile()) throw new Error("Expected regular file at feature_list.json");
    let fl;
    try {
      fl = JSON.parse(fs.readFileSync(featCheck.destAbs, "utf8"));
    } catch (err) {
      throw new Error(`Corrupt feature_list.json blocked installation: ${err instanceof Error ? err.message : String(err)}`);
    }
    if (Array.isArray(fl?.features)) {
      for (const feat of fl.features) {
        if (feat?.status === "pending-review") {
          reasons.push(`feature '${feat.id ?? "unknown"}' is 'pending-review'`);
        }
      }
    }
  }

  if (reasons.length > 0) {
    throw new Error(`Active Harness review guard blocked installation: ${reasons.join("; ")}`);
  }
  return { blocked: false, reasons: [] };
}

export function collectSkillSourceFiles(toolkitRoot, skillEntry) {
  const toolkitReal = assertSafeTargetDir(toolkitRoot);
  if (typeof skillEntry.canonicalPath !== "string" || !skillEntry.canonicalPath.endsWith("/SKILL.md")) {
    throw new Error(`Invalid canonicalPath for skill '${skillEntry.id}'`);
  }
  const skillDirRel = skillEntry.canonicalPath.slice(0, -"/SKILL.md".length);
  const { destAbs: skillDirAbs } = assertContainedPath(toolkitReal, skillDirRel, { allowMissingLeaf: false });
  const collected = [];

  function walk(dirAbs, relPrefix, depth) {
    const entries = fs.readdirSync(dirAbs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      const fullRelFromRoot = `${skillDirRel}/${rel}`;
      const { destAbs } = assertContainedPath(toolkitReal, fullRelFromRoot, { allowMissingLeaf: false });
      const st = fs.lstatSync(destAbs);
      if (st.isSymbolicLink()) throw new Error(`Symlink rejected in skill source: ${fullRelFromRoot}`);
      if (st.isDirectory()) {
        if (depth >= 1 || entry.name !== "references") {
          throw new Error(`Unsupported nested directory in skill source: ${fullRelFromRoot}`);
        }
        walk(destAbs, rel, depth + 1);
      } else if (st.isFile()) {
        const buffer = fs.readFileSync(destAbs);
        if (TEXT_EXTS.has(path.extname(entry.name).toLowerCase()) && hasCrlfBytes(buffer)) {
          throw new Error(`CRLF bytes rejected in skill source: ${fullRelFromRoot}`);
        }
        collected.push({ relPath: rel, srcAbs: destAbs, buffer, bytes: buffer.length, sha256: sha256Buffer(buffer) });
      }
    }
  }

  walk(skillDirAbs, "", 0);
  const relSet = new Set(collected.map((item) => item.relPath));
  if (!relSet.has("SKILL.md")) throw new Error(`Skill source missing SKILL.md: ${skillEntry.id}`);
  if (skillEntry.license?.licenseFilePath && !relSet.has("LICENSE.txt")) {
    throw new Error(`Skill '${skillEntry.id}' missing required standalone LICENSE.txt`);
  }
  if (skillEntry.license?.noticeFilePath && !relSet.has("NOTICE.txt")) {
    throw new Error(`Skill '${skillEntry.id}' missing required standalone NOTICE.txt`);
  }
  return collected;
}
