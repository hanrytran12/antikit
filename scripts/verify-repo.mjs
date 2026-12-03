import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const TEXT_EXTENSIONS = new Set([".md", ".json", ".mjs", ".js", ".ts", ".sh", ".yml", ".yaml", ".txt"]);
const EXACT_TEXT_FILES = new Set(["LICENSE", "NOTICE"]);
const LINE_LIMIT_DIRS = new Set(["bin", "docs", "research", "scripts", "src", "tests", "plans", "evals"]);
const LINE_LIMIT_EXTS = new Set([".md", ".mjs", ".js", ".ts", ".sh"]);
const ROOT_MANIFESTS = new Set(["package.json", "feature_list.json"]);
const SKIP_DIRS = new Set([".git", "node_modules", ".harness", "dist", "coverage"]);
const MAX_LINES = 200;

export function hasCrlfBytes(buffer) {
  return buffer.includes(0x0d);
}

export function countLines(text) {
  if (text.length === 0) return 0;
  const trimmed = text.endsWith("\n") ? text.slice(0, -1) : text;
  return trimmed.split("\n").length;
}

export function collectRepoFiles(rootDir, relDir = "") {
  const fullDir = relDir ? path.join(rootDir, relDir) : rootDir;
  if (!fs.existsSync(fullDir)) return [];
  const entries = fs.readdirSync(fullDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const files = [];
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      files.push(...collectRepoFiles(rootDir, rel));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  return files;
}

export function verifyRepository(rootDir) {
  const errors = [];
  const checkedFiles = collectRepoFiles(rootDir);

  for (const rel of ROOT_MANIFESTS) {
    const full = path.join(rootDir, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Missing required file: ${rel}`);
      continue;
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        errors.push(`${rel} must be a JSON object`);
      }
    } catch (err) {
      errors.push(`Invalid JSON in ${rel}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  for (const rel of checkedFiles) {
    const ext = path.extname(rel).toLowerCase();
    const base = path.basename(rel);
    if (!TEXT_EXTENSIONS.has(ext) && !EXACT_TEXT_FILES.has(base)) continue;
    const full = path.join(rootDir, rel);
    const buf = fs.readFileSync(full);
    if (hasCrlfBytes(buf)) {
      errors.push(`CRLF detected in ${rel} (pure LF required)`);
    }
    if (ext === ".json" && rel !== "package-lock.json" && !ROOT_MANIFESTS.has(rel)) {
      try {
        JSON.parse(buf.toString("utf8"));
      } catch (err) {
        errors.push(`Invalid JSON syntax in ${rel}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    const topDir = rel.includes("/") ? rel.split("/")[0] : "";
    if (LINE_LIMIT_DIRS.has(topDir) && LINE_LIMIT_EXTS.has(ext)) {
      const lines = countLines(buf.toString("utf8"));
      if (lines >= MAX_LINES) {
        errors.push(`${rel} has ${lines} lines (must be < ${MAX_LINES})`);
      }
    }
  }

  return { ok: errors.length === 0, checkedCount: checkedFiles.length, errors };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const result = verifyRepository(targetDir);
  if (!result.ok) {
    for (const err of result.errors) console.error(`[FAIL] ${err}`);
    process.exit(1);
  }
  console.log(`[OK] Repository static check passed (${result.checkedCount} files inspected, 0 issues).`);
}
