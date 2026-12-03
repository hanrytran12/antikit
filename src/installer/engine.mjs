import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { isWithinRoot, lstatOrNull } from "../validator/path-safety.mjs";
import { buildPlanInternal, summarizePlan } from "./plan.mjs";
import { assertContainedPath } from "./safety.mjs";

function ensureDirTracked(rootReal, targetDirAbs, createdDirs) {
  const rel = path.relative(rootReal, targetDirAbs);
  if (!rel || rel === ".") return;
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Refusing to create directory outside target root: ${targetDirAbs}`);
  }
  const segments = rel.split(path.sep);
  let current = rootReal;
  for (const seg of segments) {
    current = path.join(current, seg);
    const st = lstatOrNull(current);
    if (st) {
      if (st.isSymbolicLink()) throw new Error(`Symlink or junction rejected while creating dir: ${rel}`);
      if (!st.isDirectory()) throw new Error(`Non-directory collision while creating dir: ${rel}`);
      if (!isWithinRoot(rootReal, fs.realpathSync(current))) {
        throw new Error(`Directory escapes target root: ${rel}`);
      }
    } else {
      fs.mkdirSync(current);
      createdDirs.push(current);
    }
  }
}

export function planInstall(toolkitRoot, options = {}) {
  const internal = buildPlanInternal(toolkitRoot, options);
  return summarizePlan(internal, "plan", { dryRun: true });
}

export function installSkills(toolkitRoot, options = {}) {
  const internal = buildPlanInternal(toolkitRoot, options);
  if (options.dryRun) {
    return summarizePlan(internal, "plan", { dryRun: true, writesPerformed: 0, manifestUpdated: false });
  }

  const writeFileImpl = typeof options.writeFile === "function" ? options.writeFile : fs.writeFileSync;
  const writeOps = internal.operations.filter(
    (op) => op.action === "create" || op.action === "update" || op.action === "conflict-sidecar"
  );
  const nextManifestBuf = Buffer.from(`${JSON.stringify(internal.nextManifest, null, 2)}\n`, "utf8");
  const manifestChanged = !internal.existingManifest.rawBuffer
    || !internal.existingManifest.rawBuffer.equals(nextManifestBuf);

  if (writeOps.length === 0 && !manifestChanged) {
    return summarizePlan(internal, "install", { dryRun: false, writesPerformed: 0, manifestUpdated: false });
  }

  const stagingRel = `.agents/.antikit-staging-${crypto.randomBytes(6).toString("hex")}`;
  const { destAbs: stagingAbs } = assertContainedPath(internal.targetReal, stagingRel, { allowMissingLeaf: true });
  const createdDirs = [];
  const rollbackFiles = [];
  let writesPerformed = 0;

  try {
    ensureDirTracked(internal.targetReal, path.dirname(stagingAbs), createdDirs);
    fs.mkdirSync(stagingAbs);
    for (let i = 0; i < writeOps.length; i += 1) {
      fs.writeFileSync(path.join(stagingAbs, `payload-${i}.bin`), writeOps[i].buffer);
    }

    for (const op of writeOps) {
      const targetAbs = op.action === "conflict-sidecar" ? op.sidecarAbs : op.destAbs;
      ensureDirTracked(internal.targetReal, path.dirname(targetAbs), createdDirs);
      const existingStat = lstatOrNull(targetAbs);
      if (existingStat?.isSymbolicLink()) throw new Error(`Symlink appeared at destination: ${op.destRel}`);
      const priorBuffer = existingStat?.isFile() ? fs.readFileSync(targetAbs) : null;
      rollbackFiles.push({ absPath: targetAbs, priorBuffer });
      writeFileImpl(targetAbs, op.buffer);
      writesPerformed += 1;
    }

    if (manifestChanged) {
      ensureDirTracked(internal.targetReal, path.dirname(internal.existingManifest.absPath), createdDirs);
      rollbackFiles.push({
        absPath: internal.existingManifest.absPath,
        priorBuffer: internal.existingManifest.rawBuffer,
      });
      writeFileImpl(internal.existingManifest.absPath, nextManifestBuf);
    }
  } catch (err) {
    fs.rmSync(stagingAbs, { recursive: true, force: true });
    for (let i = rollbackFiles.length - 1; i >= 0; i -= 1) {
      const item = rollbackFiles[i];
      if (item.priorBuffer === null) {
        fs.rmSync(item.absPath, { force: true });
      } else {
        fs.writeFileSync(item.absPath, item.priorBuffer);
      }
    }
    for (let i = createdDirs.length - 1; i >= 0; i -= 1) {
      try {
        fs.rmdirSync(createdDirs[i]);
      } catch {
        // Leave non-empty directories intact during rollback.
      }
    }
    throw new Error(`Install failed and rolled back cleanly: ${err instanceof Error ? err.message : String(err)}`);
  } finally {
    fs.rmSync(stagingAbs, { recursive: true, force: true });
  }

  return summarizePlan(internal, "install", { dryRun: false, writesPerformed, manifestUpdated: manifestChanged });
}
