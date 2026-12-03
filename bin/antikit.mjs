#!/usr/bin/env node
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import {
  installSkills,
  listCatalog,
  planInstall,
  validateTarget,
} from "../src/installer/index.mjs";

const TOOLKIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function printHelp() {
  console.log([
    "AntiKit CLI — Safe zero-dependency skill installer for Google Antigravity",
    "",
    "Usage:",
    "  antikit list [--json]",
    "  antikit plan --target <dir> [--profile standalone|harness] [--bundles a,b] [--skills x,y] [--conflict preserve-user-skip|preserve-user-sidecar] [--json]",
    "  antikit install --target <dir> [--profile standalone|harness] [--bundles a,b] [--skills x,y] [--conflict preserve-user-skip|preserve-user-sidecar] [--dry-run] [--json]",
    "  antikit validate --target <dir> [--strict-hashes] [--json]",
    "  antikit --help",
  ].join("\n"));
}

function splitCsv(raw) {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function parseCliArgs(argv) {
  const args = [...argv];
  if (args.length === 0 || args.includes("--help") || args.includes("-h") || args[0] === "help") {
    return { command: "help", options: { json: false } };
  }
  const command = args.shift();
  const options = {
    targetDir: null,
    profileId: "standalone",
    bundleIds: [],
    skillIds: [],
    conflictPolicy: null,
    dryRun: false,
    strictHashes: false,
    json: false,
  };

  const requireValue = (flag, idx) => {
    const val = args[idx + 1];
    if (!val || val.startsWith("--")) throw new Error(`Missing value for ${flag}`);
    return val;
  };

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === "--json") options.json = true;
    else if (token === "--dry-run") options.dryRun = true;
    else if (token === "--strict-hashes") options.strictHashes = true;
    else if (token === "--target") {
      options.targetDir = requireValue(token, i);
      i += 1;
    } else if (token === "--profile") {
      options.profileId = requireValue(token, i);
      i += 1;
    } else if (token === "--bundles") {
      options.bundleIds.push(...splitCsv(requireValue(token, i)));
      i += 1;
    } else if (token === "--skills") {
      options.skillIds.push(...splitCsv(requireValue(token, i)));
      i += 1;
    } else if (token === "--conflict") {
      options.conflictPolicy = requireValue(token, i);
      i += 1;
    } else {
      throw new Error(`Unknown CLI argument: '${token}'`);
    }
  }
  return { command, options };
}

function formatTextResult(command, result) {
  if (command === "list") {
    const lines = [
      `AntiKit v${result.toolkitVersion} — ${result.skillCount} V1 skills across ${result.bundleCount} bundles`,
      `Profiles: ${result.profiles.map((p) => p.id).join(", ")}`,
      "Bundles:",
      ...result.bundles.map((b) => `  - ${b.id} (${b.skillCount} skills; requires: ${b.requiredBundles.join(", ") || "none"})`),
    ];
    return lines.join("\n");
  }
  if (command === "validate") {
    const status = result.ok ? "[OK]" : "[FAIL]";
    const lines = [
      `${status} Target validation (${result.profile}): ${result.installedSkills.length} installed skills, ${result.modifiedFiles.length} modified, ${result.missingFiles.length} missing`,
      ...result.warnings.map((w) => `  [WARN] ${w}`),
      ...result.errors.map((e) => `  [ERR] ${e}`),
    ];
    return lines.join("\n");
  }
  const s = result.summary;
  const tag = result.dryRun ? "DRY-RUN" : "INSTALLED";
  return [
    `[${tag}] profile=${result.profile} bundles=[${result.resolvedBundles.join(",")}] skills=${result.resolvedSkills.length} (~${result.contextFootprint.estimatedDescriptionTokens} desc tokens)`,
    `Summary: create=${s.create} update=${s.update} unchanged=${s.unchanged} conflict-skip=${s["conflict-skip"]} conflict-sidecar=${s["conflict-sidecar"]}`,
  ].join("\n");
}

export function runCli(argv, toolkitRoot = TOOLKIT_ROOT) {
  let wantsJson = argv.includes("--json");
  try {
    const { command, options } = parseCliArgs(argv);
    wantsJson = options.json;
    if (command === "help") {
      printHelp();
      return 0;
    }
    let result;
    if (command === "list") result = listCatalog(toolkitRoot);
    else if (command === "plan") result = planInstall(toolkitRoot, options);
    else if (command === "install") result = installSkills(toolkitRoot, options);
    else if (command === "validate") result = validateTarget(toolkitRoot, options.targetDir, { strictHashes: options.strictHashes });
    else throw new Error(`Unknown command '${command}'. Run 'antikit --help' for usage.`);

    if (options.json) console.log(JSON.stringify(result, null, 2));
    else console.log(formatTextResult(command, result));
    return result.ok === false ? 1 : 0;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (wantsJson) console.error(JSON.stringify({ ok: false, error: message }, null, 2));
    else console.error(`[ERROR] ${message}`);
    return 1;
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  process.exitCode = runCli(process.argv.slice(2));
}
