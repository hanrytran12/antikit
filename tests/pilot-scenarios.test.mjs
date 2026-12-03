import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import { countLines, hasCrlfBytes } from "../scripts/verify-repo.mjs";
import { installSkills, planInstall, validateTarget } from "../src/installer/index.mjs";

const ROOT = process.cwd();
const LINK_TYPE = process.platform === "win32" ? "junction" : "dir";

const PILOTS = [
  {
    id: "P1-crud",
    profileId: "standalone",
    bundles: ["core", "backend", "frontend", "testing"],
    expectedSkills: 20,
    expectedDedup: [],
    expectedDescChars: 6145,
    expectedTokens: 1537,
    expectedBytes: 123273,
  },
  {
    id: "P2-backend-api",
    profileId: "harness",
    bundles: ["core", "backend", "testing", "security"],
    expectedSkills: 18,
    expectedDedup: ["security-review"],
    expectedDescChars: 5461,
    expectedTokens: 1366,
    expectedBytes: 111259,
  },
  {
    id: "P3-ai-app",
    profileId: "standalone",
    bundles: ["core", "ai-engineering", "backend", "testing"],
    expectedSkills: 23,
    expectedDedup: [],
    expectedDescChars: 7056,
    expectedTokens: 1764,
    expectedBytes: 144243,
  },
  {
    id: "P4-mv3-extension",
    profileId: "standalone",
    bundles: ["core", "browser-extension", "frontend", "testing"],
    expectedSkills: 19,
    expectedDedup: [],
    expectedDescChars: 5812,
    expectedTokens: 1453,
    expectedBytes: 116613,
  },
  {
    id: "P5-maintenance",
    profileId: "harness",
    bundles: ["core", "testing", "security"],
    expectedSkills: 15,
    expectedDedup: ["security-review"],
    expectedDescChars: 4521,
    expectedTokens: 1131,
    expectedBytes: 90329,
  },
  {
    id: "P6-zalo-full-composition",
    profileId: "harness",
    bundles: ["core", "browser-extension", "ai-engineering", "backend", "frontend", "testing", "security"],
    expectedSkills: 27,
    expectedDedup: ["security-review"],
    expectedDescChars: 8347,
    expectedTokens: 2087,
    expectedBytes: 170527,
  },
  {
    id: "P6a-zalo-mv3-slice",
    profileId: "standalone",
    bundles: ["core", "browser-extension", "testing"],
    expectedSkills: 17,
    expectedDedup: [],
    expectedDescChars: 5128,
    expectedTokens: 1282,
    expectedBytes: 104599,
  },
];

function collectSkillFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectSkillFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

test("all 5 required project categories plus Zalo composition pilots install, deduplicate, and validate cleanly", () => {
  for (const pilot of PILOTS) {
    const target = fs.mkdtempSync(path.join(os.tmpdir(), `antikit-pilot-${pilot.id}-`));
    try {
      let sentinelAgents = null;
      if (pilot.profileId === "harness") {
        sentinelAgents = "# sentinel AGENTS.md for pilot\n";
        fs.writeFileSync(path.join(target, "AGENTS.md"), sentinelAgents, "utf8");
        fs.writeFileSync(path.join(target, "feature_list.json"), JSON.stringify({ features: [{ id: "f1", status: "pass" }] }), "utf8");
      }

      const plan = planInstall(ROOT, { targetDir: target, profileId: pilot.profileId, bundleIds: pilot.bundles });
      assert.equal(plan.resolvedSkills.length, pilot.expectedSkills, `${pilot.id} skill count`);
      assert.deepEqual(plan.deduplicatedSkills, pilot.expectedDedup, `${pilot.id} dedup`);
      assert.equal(plan.contextFootprint.totalDescriptionChars, pilot.expectedDescChars, `${pilot.id} desc chars`);
      assert.equal(plan.contextFootprint.estimatedDescriptionTokens, pilot.expectedTokens, `${pilot.id} tokens`);
      assert.equal(plan.contextFootprint.totalSkillBytes, pilot.expectedBytes, `${pilot.id} skill bytes`);
      assert.ok(plan.contextFootprint.estimatedDescriptionTokens < 20000, `${pilot.id} under 20k token budget`);
      assert.equal(fs.existsSync(path.join(target, ".agents")), false, `${pilot.id} dry-run made no writes`);

      const installed = installSkills(ROOT, { targetDir: target, profileId: pilot.profileId, bundleIds: pilot.bundles });
      assert.equal(installed.ok, true);
      assert.equal(installed.resolvedSkills.length, pilot.expectedSkills);
      assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "security-review", "LICENSE.txt")), true);
      assert.equal(fs.existsSync(path.join(target, ".agents", "skills", "security-review", "NOTICE.txt")), true);

      const check = validateTarget(ROOT, target, { strictHashes: true });
      assert.equal(check.ok, true, `${pilot.id} validateTarget ok`);
      assert.equal(check.intact, true, `${pilot.id} validateTarget intact`);
      assert.equal(check.installedSkills.length, pilot.expectedSkills);

      if (sentinelAgents !== null) {
        assert.equal(fs.readFileSync(path.join(target, "AGENTS.md"), "utf8"), sentinelAgents);
      }
    } finally {
      fs.rmSync(target, { recursive: true, force: true });
    }
  }
});

test("reusable skills contain zero Zalo assumptions and Phase 9 docs preserve pure LF, <200L, and honest CONDITIONAL_READY", () => {
  const skillFiles = collectSkillFiles(path.join(ROOT, "skills"));
  for (const file of skillFiles) {
    const text = fs.readFileSync(file, "utf8");
    assert.equal(/\bzalo\b|chat\.zalo\.me/i.test(text), false, `Zalo coupling found in ${file}`);
  }

  for (const rel of ["README.md", "docs/AUTHORING_GUIDE.md", "docs/TROUBLESHOOTING.md", "docs/PILOT_SCENARIOS.md", "docs/DISTRIBUTION.md"]) {
    const buf = fs.readFileSync(path.join(ROOT, rel));
    assert.equal(hasCrlfBytes(buf), false, `CRLF found in ${rel}`);
    const lines = countLines(buf.toString("utf8"));
    assert.ok(lines < 200, `${rel} has ${lines} lines (must be < 200)`);
  }

  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const pilotsDoc = fs.readFileSync(path.join(ROOT, "docs/PILOT_SCENARIOS.md"), "utf8");
  assert.ok(readme.includes("CONDITIONAL_READY"));
  assert.ok(readme.includes("docs/MANUAL_NATIVE_VALIDATION.md"));
  assert.ok(pilotsDoc.includes("CONDITIONAL_READY"));
  assert.ok(pilotsDoc.includes("Zalo Smart Scheduler"));

  const packOut = JSON.parse(execSync("npm pack --dry-run --json", { cwd: ROOT, encoding: "utf8" }))[0];
  const packedPaths = packOut.files.map((f) => f.path);
  assert.equal(packOut.entryCount, 114);
  assert.equal(packedPaths.includes("README.md"), true);
  assert.equal(packedPaths.some((p) => p.includes("harness-creator")), false);
});

test("validateTarget catches unmanaged symlinked or junctioned references directories (Phase 8 polish)", () => {
  const target = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-ref-link-"));
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-ref-outside-"));
  try {
    installSkills(ROOT, { targetDir: target, profileId: "standalone", skillIds: ["fastapi"] });
    const unmanagedSkillDir = path.join(target, ".agents", "skills", "custom-user-skill");
    fs.mkdirSync(unmanagedSkillDir, { recursive: true });
    fs.symlinkSync(outside, path.join(unmanagedSkillDir, "references"), LINK_TYPE);

    const res = validateTarget(ROOT, target);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes("custom-user-skill/references")));
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
    fs.rmSync(outside, { recursive: true, force: true });
  }
});
