# AntiKit Skill Registry Specification

> Status: `PROPOSED` (Phase 2 Specification awaiting Gate B Approval; machine-readable contract in `schemas/skill-registry.schema.json`).

## 1. Purpose & Canonical Metadata Ownership
`registry/skills.json` is AntiKit's single canonical machine-readable index of implemented and planned skills. It prevents metadata duplication while keeping `SKILL.md` frontmatter lean for Antigravity context efficiency:

| Artifact | Authoritative Fields | Consumer |
|----------|----------------------|----------|
| `SKILL.md` frontmatter | `name`, `description` (triggers + negative triggers) | Antigravity discovery engine |
| `registry/skills.json` | `id`, `version`, `ownerBundle`, `bundles[]`, `canonicalPath`, `layer`, `skillType`, `strategy`, `origin`, `license`, `compatibility`, `contextBudget`, `evaluation`, `status`, `requiredSkills`, `relatedSkills` | Static validator, bundle resolver, installer, provenance audit |
| `bundles/<bundle-id>.json` | Logical bundle grouping (`skills[]`, `requiredBundles[]`, `v1Release`) | Selective bundle installer & doctor |
| `profiles/{standalone,harness}.json` | Target root, protected paths, conflict handling, safety gates | Safe installer (`standalone` vs `harness`) |

## 2. Top-Level Registry Structure (`registry/skills.json`)
- `schemaVersion`: SemVer string (initial `"1.0.0"`).
- `repositoryLicense`: `"Apache-2.0"` (Gate A Decision A1 — original AntiKit artifacts only; never overrides upstream component licenses).
- `updatedAt`: ISO-8601 date (`YYYY-MM-DD`).
- `skills[]`: Array of canonical skill entries sorted deterministically by `id`.

## 3. Canonical Skill Entry Contract
Every entry in `skills[]` MUST include:
- **`id`**: Unique lowercase kebab-case identifier matching `SKILL.md` directory name and frontmatter `name`.
- **`version`**: SemVer string (`"0.1.0"`, incremented on behavioral/content revisions).
- **`ownerBundle`**: Single canonical bundle ID owning the source directory (`skills/<ownerBundle>/<id>/SKILL.md`).
- **`bundles`**: Non-empty unique array of bundle IDs referencing this skill; **`bundles[0]` MUST equal `ownerBundle`** (e.g., `security-review` has `ownerBundle: "security"`, `bundles: ["security", "core"]`).
- **`canonicalPath`**: Relative POSIX path `skills/<ownerBundle>/<id>/SKILL.md` (unique across the entire registry; zero duplicate skill folders).
- **`layer`**: `"L1_ENGINEERING" | "L2_DOMAIN" | "L3_TECHNOLOGY"`.
- **`skillType`**: `"PROCESS" | "KNOWLEDGE" | "EVALUATION"`.
- **`strategy`**: `"AUTHOR" | "REUSE" | "ADAPT"`. *(Approved consolidated capabilities are documented under `absorbedCapabilities[]` on their target skill rather than creating duplicate skill directories.)*
- **`priority`**: `"V1_P0" | "V1_P1" | "V2_BACKLOG" | "V3_BACKLOG"` (validated cross-field against strategy and catalog).
- **`absorbedCapabilities`**: Optional array of approved consolidated capability records (`capabilityId`, `referencePath`, `loadCondition`) — e.g., `browser-extension-development` lists `content-script`, `dom-observation`, `browser-messaging`, and `browser-service-worker`.
- **`origin`**:
  - `originType`: `"ORIGINAL_ANTIKIT" | "UPSTREAM_REUSED" | "UPSTREAM_ADAPTED"` (bound strictly to `strategy`: `AUTHOR` <-> `ORIGINAL_ANTIKIT`, `REUSE` <-> `UPSTREAM_REUSED`, `ADAPT` <-> `UPSTREAM_ADAPTED`).
  - `repositories`: Non-empty array of upstream repo slugs (`owner/repo`) for reused/adapted skills, or official documentation identifiers for `AUTHOR` skills.
  - `sourcePaths`: Inspected upstream file paths or official documentation URLs.
  - `revision`: Verified 40-char Git commit SHA(s) for `REUSE`/`ADAPT`, or verified official-docs date/version tag (e.g., `"official-docs-2026-12-02"`) for `AUTHOR`.
  - `modificationsSummary`: Array of changes made (`[]` permitted for verbatim `REUSE`; non-empty required for `ADAPT`).
- **`license`** (Decision B3 — Separate License Text vs Notice Files):
  - `spdx`: Verified SPDX expression from the approved permissive allowlist (`Apache-2.0`, `MIT`, `MIT / Apache-2.0`, `Apache-2.0 / MIT`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`). Original `AUTHOR` skills MUST declare `"Apache-2.0"`.
  - `preserveUpstreamLicense`: Boolean (`true` required for every `REUSE`/`ADAPT` skill).
  - `attributionRequired`: Boolean (`true` required for every `REUSE`/`ADAPT` skill).
  - `licenseFilePath`: Relative path to `skills/<ownerBundle>/<id>/LICENSE.txt` (upstream license text; required for `REUSE`/`ADAPT`) or `null` (original `AUTHOR`).
  - `noticeFilePath`: Relative path to `skills/<ownerBundle>/<id>/NOTICE.txt` (upstream notices, copyright, attribution, and modification statements; required whenever upstream notices or modifications apply) or `null`.
- **`compatibility`**: `{ antigravity: "DOCS_VERIFIED" | "RUNTIME_VERIFIED" | "UNKNOWN", harnessCompatible: boolean, modelAgnostic: boolean, requiresScripts: boolean }`.
- **`contextBudget`**: Measured metrics `{ descriptionChars, skillLines, skillBytes, referenceCount, totalReferenceBytes }`.
- **`evaluation`**: `{ staticStatus: "NOT_RUN" | "PASS" | "FAIL", behavioralStatus: "NOT_RUN" | "BLOCKED" | "PASS" | "FAIL", scenarioPath: string | null, lastEvaluatedAt: string | null }`.
- **`requiredSkills`** & **`relatedSkills`**: Arrays of valid distinct canonical skill IDs; `requiredSkills` MUST form a cycle-free DAG.
- **`status`**: Lifecycle state (Section 4).

## 4. Skill Lifecycle State Machine
```text
PLANNED -> RESEARCHED -> IMPLEMENTED -> STATIC_VALIDATED -> EVALUATION_PENDING -> EVALUATED -> RELEASE_READY
                                                                                       (also: BLOCKED | DEPRECATED)
```
- **Hard Governance Invariants**:
  1. Static validation alone can **never** advance a skill beyond `STATIC_VALIDATED`.
  2. Advancing to `EVALUATED` requires reproducible behavioral evaluation results (not fabricated or `NOT_RUN`).
  3. Advancing to `RELEASE_READY` requires passing static validation, passing behavioral evaluation, verified license/attribution compliance, and Antigravity runtime verification.
  4. Any skill with `license.spdx` outside the permissive allowlist or missing pinned provenance MUST fail validation immediately.
