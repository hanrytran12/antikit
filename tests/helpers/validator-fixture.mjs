import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";

export const SHA_SAMPLE = "e997ac5b9a74eab332d5e9793bb38a38c8cfdd74";
export const SEC_CONTROLS_OK = {
  rejectPathTraversal: true, rejectSymlinkEscape: true, enforceDestinationContainment: true,
  verifyManifestHashes: true, forbidUntrustedScriptExecution: true
};

export function writeLf(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  return Buffer.byteLength(content, "utf8");
}

export function makeSkill(id, ownerBundle, strategy, overrides = {}) {
  const isAuth = strategy === "AUTHOR";
  const isAdapt = strategy === "ADAPT";
  return {
    id, version: "0.1.0", ownerBundle, bundles: [ownerBundle],
    canonicalPath: `skills/${ownerBundle}/${id}/SKILL.md`,
    layer: "L1_ENGINEERING", skillType: "PROCESS", strategy, priority: "V1_P0", status: "STATIC_VALIDATED",
    origin: {
      originType: isAuth ? "ORIGINAL_ANTIKIT" : isAdapt ? "UPSTREAM_ADAPTED" : "UPSTREAM_REUSED",
      repositories: [isAuth ? "https://fastapi.tiangolo.com/" : "https://github.com/example/upstream"],
      sourcePaths: [isAuth ? "tutorial/" : `skills/${id}/SKILL.md`],
      revision: isAuth ? "official-docs-2026-12-03" : SHA_SAMPLE,
      modificationsSummary: isAdapt ? ["Adapted for Antigravity Harness"] : []
    },
    license: {
      spdx: isAuth ? "Apache-2.0" : "MIT", preserveUpstreamLicense: !isAuth, attributionRequired: !isAuth,
      licenseFilePath: isAuth ? null : `skills/${ownerBundle}/${id}/LICENSE.txt`,
      noticeFilePath: isAdapt ? `skills/${ownerBundle}/${id}/NOTICE.txt` : null
    },
    compatibility: { antigravity: "DOCS_VERIFIED", harnessCompatible: true, modelAgnostic: true, requiresScripts: false },
    contextBudget: { descriptionChars: 64, skillLines: 6, skillBytes: 150, referenceCount: 0, totalReferenceBytes: 0 },
    evaluation: { staticStatus: "PASS", behavioralStatus: "NOT_RUN", scenarioPath: null, lastEvaluatedAt: null },
    requiredSkills: [], relatedSkills: [], ...overrides
  };
}

export function makeBaseFixture() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "antikit-val-"));
  const baseProf = {
    schemaVersion: "1.0.0", defaultInstallRoot: ".agents/skills",
    managedManifestPath: ".agents/.antikit-manifest.json", forbidRootRuleMutation: true, securityControls: SEC_CONTROLS_OK
  };
  writeLf(tmp, "profiles/standalone.json", JSON.stringify({
    ...baseProf, id: "standalone", name: "Standalone", description: "Standalone fixture profile",
    optionalGlobalRoot: "~/.gemini/config/skills", protectedPaths: ["AGENTS.md"],
    activeReviewGuard: false, conflictPolicy: "preserve-user-sidecar"
  }, null, 2) + "\n");
  writeLf(tmp, "profiles/harness.json", JSON.stringify({
    ...baseProf, id: "harness", name: "Harness", description: "Harness fixture profile",
    optionalGlobalRoot: null, protectedPaths: ["AGENTS.md", ".harness/**"],
    activeReviewGuard: true, conflictPolicy: "preserve-user-skip"
  }, null, 2) + "\n");
  return tmp;
}
