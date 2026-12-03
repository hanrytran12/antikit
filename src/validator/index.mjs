import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSkillDirectory } from "./frontmatter.mjs";
import { validateBundleData, validateEvalScenarioData, validateProfileData } from "./manifest-rules.mjs";
import { lstatOrNull, readSafeUtf8File, resolveContainedFile } from "./path-safety.mjs";
import { detectCycles, validateRegistryData } from "./schema-rules.mjs";

function readJsonSafe(rootDir, relPath, errors) {
  try {
    const { text } = readSafeUtf8File(rootDir, relPath);
    return JSON.parse(text);
  } catch (err) {
    errors.push(`${relPath}: ${err instanceof Error ? err.message : String(err)}`);
    return null;
  }
}

function listJsonFiles(rootDir, relDir, errors) {
  const full = path.join(path.resolve(rootDir), relDir);
  const stat = lstatOrNull(full);
  if (!stat) return [];
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    errors.push(`${relDir}: symlink or non-directory rejected`);
    return [];
  }
  const files = [];
  for (const e of fs.readdirSync(full, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.name.endsWith(".json")) continue;
    if (e.isSymbolicLink()) {
      errors.push(`${relDir}/${e.name}: symlink JSON file rejected`);
      continue;
    }
    if (e.isFile()) files.push(e.name);
  }
  return files;
}

function findNestedSkillPaths(rootDir, errors) {
  const skillsRoot = path.join(path.resolve(rootDir), "skills");
  const rootStat = lstatOrNull(skillsRoot);
  if (!rootStat) return [];
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    errors.push("skills: symlink or non-directory rejected");
    return [];
  }
  const found = [];
  for (const bundleEntry of fs.readdirSync(skillsRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (bundleEntry.isSymbolicLink()) {
      errors.push(`skills/${bundleEntry.name}: symlink directory rejected`);
      continue;
    }
    if (!bundleEntry.isDirectory()) continue;
    const bundleDir = path.join(skillsRoot, bundleEntry.name);
    if (lstatOrNull(path.join(bundleDir, "SKILL.md"))) continue; // Harness top-level helper (e.g., skills/harness-creator/SKILL.md)
    for (const skillEntry of fs.readdirSync(bundleDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (skillEntry.isSymbolicLink()) {
        errors.push(`skills/${bundleEntry.name}/${skillEntry.name}: symlink directory rejected`);
        continue;
      }
      if (!skillEntry.isDirectory()) continue;
      const rel = `skills/${bundleEntry.name}/${skillEntry.name}/SKILL.md`;
      if (lstatOrNull(path.join(bundleDir, skillEntry.name, "SKILL.md"))) found.push(rel);
    }
  }
  return found;
}

export function validateToolkit(rootDir) {
  const errors = [];
  const reg = readJsonSafe(rootDir, "registry/skills.json", errors);
  const skillById = new Map();
  const registeredPaths = new Set();

  if (reg) {
    errors.push(...validateRegistryData(reg));
    for (const s of Array.isArray(reg.skills) ? reg.skills : []) {
      if (s && typeof s.id === "string") {
        skillById.set(s.id, s);
        if (typeof s.canonicalPath === "string") registeredPaths.add(s.canonicalPath);
      }
      if (s && s.status !== "PLANNED" && s.status !== "RESEARCHED") {
        const res = validateSkillDirectory(rootDir, s);
        errors.push(...res.errors);
      }
      if (s?.evaluation?.scenarioPath) {
        try {
          resolveContainedFile(rootDir, s.evaluation.scenarioPath);
        } catch (err) {
          errors.push(`${s.id}: scenarioPath error: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
  }

  for (const diskPath of findNestedSkillPaths(rootDir, errors)) {
    if (!registeredPaths.has(diskPath)) errors.push(`Unregistered skill on disk: ${diskPath}`);
  }

  const bundleFiles = listJsonFiles(rootDir, "bundles", errors);
  const bundleIds = new Set(bundleFiles.map((f) => f.replace(/\.json$/, "")));
  const bundleMap = new Map();
  const bundleGraph = new Map();
  for (const file of bundleFiles) {
    const id = file.replace(/\.json$/, "");
    const bundle = readJsonSafe(rootDir, `bundles/${file}`, errors);
    if (bundle) {
      errors.push(...validateBundleData(bundle, id, skillById, bundleIds));
      bundleMap.set(id, bundle);
      bundleGraph.set(id, Array.isArray(bundle.requiredBundles) ? bundle.requiredBundles : []);
    }
  }
  errors.push(...detectCycles(bundleGraph, "requiredBundles"));
  for (const s of skillById.values()) {
    if (s.status === "PLANNED" || s.status === "RESEARCHED") continue;
    for (const bId of Array.isArray(s.bundles) ? s.bundles : []) {
      const b = bundleMap.get(bId);
      if (!b) errors.push(`${s.id}: implemented skill references missing bundle manifest 'bundles/${bId}.json'`);
      else if (Array.isArray(b.skills) && !b.skills.includes(s.id)) {
        errors.push(`${s.id}: implemented skill missing from bundle '${bId}' skills[]`);
      }
    }
  }

  for (const pid of ["standalone", "harness"]) {
    const prof = readJsonSafe(rootDir, `profiles/${pid}.json`, errors);
    if (prof) errors.push(...validateProfileData(prof, pid));
  }

  const scenarioFiles = listJsonFiles(rootDir, "evals/scenarios", errors);
  for (const file of scenarioFiles) {
    const sc = readJsonSafe(rootDir, `evals/scenarios/${file}`, errors);
    if (sc) errors.push(...validateEvalScenarioData(sc));
  }

  return {
    ok: errors.length === 0,
    counts: {
      skills: skillById.size,
      bundles: bundleFiles.length,
      profiles: 2,
      scenarios: scenarioFiles.length
    },
    errors
  };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
  const result = validateToolkit(targetDir);
  if (!result.ok) {
    for (const err of result.errors) console.error(`[FAIL] ${err}`);
    process.exit(1);
  }
  const c = result.counts;
  console.log(`[OK] AntiKit validation passed (${c.skills} skills, ${c.bundles} bundles, ${c.profiles} profiles, ${c.scenarios} scenarios, 0 issues).`);
}
