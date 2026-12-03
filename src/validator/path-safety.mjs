import * as fs from "node:fs";
import * as path from "node:path";

const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/;
const DRIVE_LETTER_RE = /^[A-Za-z]:/;

export function hasCrlfBytes(buffer) {
  return buffer.includes(0x0d);
}

export function assertSafeRelativePath(relPath) {
  if (typeof relPath !== "string" || relPath.length === 0 || relPath !== relPath.trim()) {
    throw new Error(`Invalid relative path: '${String(relPath)}'`);
  }
  if (CONTROL_CHAR_RE.test(relPath) || relPath.includes("\\") || relPath.startsWith("/") || relPath.startsWith("~") || DRIVE_LETTER_RE.test(relPath)) {
    throw new Error(`Unsafe relative path: '${relPath}'`);
  }
  const segments = relPath.split("/");
  if (segments.some((seg) => seg === "" || seg === "." || seg === "..")) {
    throw new Error(`Path traversal or empty segment rejected: '${relPath}'`);
  }
  return relPath;
}

export function isWithinRoot(rootReal, targetReal) {
  const normRoot = process.platform === "win32" ? rootReal.toLowerCase() : rootReal;
  const normTarget = process.platform === "win32" ? targetReal.toLowerCase() : targetReal;
  const rel = path.relative(normRoot, normTarget);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

export function lstatOrNull(absPath) {
  try {
    return fs.lstatSync(absPath);
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "ENOENT") return null;
    throw err;
  }
}

export function resolveContainedFile(rootDir, relPath) {
  const safeRel = assertSafeRelativePath(relPath);
  const rootReal = fs.realpathSync(path.resolve(rootDir));
  const segments = safeRel.split("/");
  let current = rootReal;
  let lastStat = null;
  for (const seg of segments) {
    current = path.join(current, seg);
    lastStat = lstatOrNull(current);
    if (!lastStat) {
      throw new Error(`Missing file: ${safeRel}`);
    }
    if (lastStat.isSymbolicLink()) {
      throw new Error(`Symlink or junction rejected along path: ${safeRel}`);
    }
  }
  if (!lastStat || !lastStat.isFile()) {
    throw new Error(`Expected regular file: ${safeRel}`);
  }
  const fileReal = fs.realpathSync(current);
  if (!isWithinRoot(rootReal, fileReal)) {
    throw new Error(`Resolved file escapes root directory: ${safeRel}`);
  }
  return fileReal;
}

export function readSafeUtf8File(rootDir, relPath) {
  const fullPath = resolveContainedFile(rootDir, relPath);
  const buffer = fs.readFileSync(fullPath);
  if (hasCrlfBytes(buffer)) {
    throw new Error(`CRLF line endings rejected in ${relPath}`);
  }
  return { fullPath, buffer, text: buffer.toString("utf8") };
}
