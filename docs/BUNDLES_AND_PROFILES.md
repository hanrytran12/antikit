# AntiKit Bundles and Profiles Specification

> Status: `PROPOSED` (Phase 2 Specification awaiting Gate B Approval; schemas in `schemas/bundle.schema.json` and `schemas/profile.schema.json`).

## 1. Logical Bundle Architecture
Bundles are **logical collections** stored in `bundles/<bundle-id>.json` referencing canonical skill IDs from `registry/skills.json`. Bundles **never** duplicate skill directories or maintain forked skill copies.

### Gate A Reconciled 12-Bundle Catalog (113 Distinct Skills = 120 Capabilities)
| # | Bundle ID | Display Name | Owned Distinct | Shared Refs | Approved Merges Inside Bundle | V1 Distinct |
|---|-----------|--------------|----------------|-------------|-------------------------------|-------------|
| 01 | `core` | Core Engineering | 12 | +1 (`security-review`) | 0 | 12 |
| 02 | `frontend` | Frontend Engineering | 10 | 0 | 0 | 2 |
| 03 | `backend` | Backend Engineering | 13 | 0 | 0 | 3 |
| 04 | `ai-engineering` | AI Engineering | 15 | 0 | 0 | 5 |
| 05 | `database` | Database Engineering | 10 | 0 | 0 | 0 |
| 06 | `ui-ux` | UI/UX Design | 7 | 0 | 1 (`visual-design -> ui-design`) | 0 |
| 07 | `devops` | DevOps and Infrastructure | 10 | 0 | 0 | 0 |
| 08 | `security` | Security Engineering | 7 | 0 | 1 (`owasp-security -> secure-coding`) | 1 |
| 09 | `browser-extension` | Browser Extension and Automation | 4 | 0 | 4 (`content-script`, `dom-observation`, `browser-messaging`, `browser-service-worker -> browser-extension-development`) | 2 |
| 10 | `mobile-desktop` | Mobile and Desktop Engineering | 8 | 0 | 0 | 0 |
| 11 | `testing` | Testing and Quality Engineering | 8 | 0 | 1 (`regression-testing -> testing-strategy`) | 2 |
| 12 | `architecture` | Software Architecture | 9 | 0 | 0 | 0 |
| **Total** | **12 bundles** | **Full Catalog** | **113** | **1 shared ref** | **7 approved merges (3 V1 + 4 V2/V3)** | **27 (+3 V1 refs = 30)** |

- **Canonical `security-review` Ownership**: Owned by `security` (`skills/security/security-review/SKILL.md`), listed in both `bundles/security.json` and `bundles/core.json`. Installing `--bundles core,security` deduplicates `security-review` cleanly to one installed folder `.agents/skills/security-review/`.
- **Selective Installation Guidance**: Because Antigravity enforces a shared 20,000-token customization budget across active skills, users install only task-relevant bundles (e.g., `core` + `backend`) rather than bulk-installing all 113 skills.

## 2. Bundle Manifest Contract (`bundles/<bundle-id>.json`)
- `schemaVersion`: SemVer string (`"1.0.0"`).
- `id`: Lowercase kebab-case bundle ID matching filename `<bundle-id>.json`.
- `name`, `description`: Concise human-readable metadata.
- `skills`: Unique array of **implemented, installable** canonical skill IDs present in `registry/skills.json` with a real `SKILL.md` on disk (may be `[]` during bootstrap before skills are implemented; never lists unimplemented placeholders).
- `plannedSkills`: Optional unique array of planned skill IDs from `research/skill-inventory.json` (informational only; never treated as installed or available).
- `requiredBundles`: Array of prerequisite bundle IDs (must be acyclic; `core` has `[]`).
- `v1Release`: Boolean indicating whether the bundle contains V1 priority skills.
- `notes`: Optional installation/context-budget guidance.

## 3. Installation Profiles (`profiles/standalone.json` & `profiles/harness.json`)
Profiles define declarative target rules consumed by the future Phase 8 installer (never a separate Agent Runtime):

| Property | `standalone` Profile | `harness` Profile |
|----------|----------------------|-------------------|
| Default Workspace Skill Root | `.agents/skills` (flattened `<skill-id>/`) | `.agents/skills` (flattened `<skill-id>/`) |
| Optional Global Root (Explicit Opt-In Only) | `~/.gemini/config/skills` | Not recommended for repo-scoped Harness runs (requires explicit `--global`) |
| Managed Manifest Path | `.agents/.antikit-manifest.json` | `.agents/.antikit-manifest.json` |
| Root Instruction Mutation (`AGENTS.md`, `GEMINI.md`, `.agents/rules/`) | **FORBIDDEN** | **FORBIDDEN** |
| Protected Harness Paths (Read-Only / Never Modified) | N/A | `AGENTS.md`, `ANTIGRAVITY.md`, `feature_list.json`, `init.sh`, `tools/audit-harness.sh`, `tools/ci-verify.sh`, `.harness/**`, `evaluations/**`, `skills/harness-creator/**` |
| Active Review Guard | N/A | Refuses/warns if `.harness/runtime-state.json` is in `awaiting_review`, `under_review`, or `quality_gate` (protects bound `snapshotHash`) |
| User-Modified Conflict Policy | Preserve user file; write incoming copy to `.agents/.antikit-conflicts/` or skip (`--dry-run` reports first) | Same — never silently overwrite user edits |

## 4. Mandatory Security Requirements for Future Installer (Phase 8 under Gate C Milestone)
Any executable installer or validator code added in Phase 3/8 MUST enforce:
1. **Path Traversal Defense**: Reject `..`, absolute paths, drive letters, and null bytes in all skill IDs, manifest entries, and relative paths.
2. **Symlink & Junction Handling**: Inspect every destination component with `lstatSync` / `realpathSync`; refuse symlink/junction escapes outside the target skill root.
3. **Destination Containment**: Verify resolved canonical target paths remain strictly within the authorized installation root before any write or delete.
4. **Manifest Integrity**: Record SHA-256 hashes and installed versions of every AntiKit-managed file in `.agents/.antikit-manifest.json`; verify hash before updating or removing a file.
5. **User-Modified File Preservation**: Never overwrite or delete a file whose current SHA-256 differs from the recorded manifest hash.
6. **Zero Untrusted Script Execution**: Never execute upstream scripts, `curl | sh`, `Invoke-Expression`, or `npx --yes` auto-downloads during installation.
