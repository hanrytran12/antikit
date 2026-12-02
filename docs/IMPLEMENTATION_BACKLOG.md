# AntiKit Revised Implementation Backlog (Gate B Roadmap)

> Status: `PROPOSED` (Gate A Reconciled Counts `VERIFIED`; Phase 3+ execution awaits **Gate B Human Approval**).

## 1. Exact Reconciled Catalog Totals (`VERIFIED` via `research/skill-inventory.json`)
- **Full Catalog**: `12` logical bundles, `120` proposed capability entries -> **`113` distinct skills** (`69 AUTHOR`, `44 ADAPT`, `0 REUSE` currently assigned [verbatim `REUSE` remains permitted whenever an upstream skill fits without artificial edits]) + **`7` approved `MERGE` consolidations**.
- **Canonical Cross-Bundle Ownership**: `security-review` has one canonical implementation (`skills/security/security-review/SKILL.md`, owned by `security`) referenced by both `security` and `core` bundles (`core` = 12 owned + 1 shared ref).
- **Revised V1 Target**: **`27` distinct V1 skills** (`24 V1_P0 + 3 V1_P1`) + **`3` approved V1 MV3 reference consolidations** (`content-script`, `dom-observation`, `browser-messaging` inside `browser-extension-development`) = **`30` V1 capabilities (100% coverage)**.

## 2. Phase 3 Detailed Proposal — Foundation, Representative Trio & Early Pilot (Gate C)
**Do not start until Gate B human approval is granted.** Proposed execution order under Harness V2:
1. **Feature `phase-3a-validator-and-manifests`**:
   - Implement zero-dependency `src/validator/` validating `SKILL.md` frontmatter, byte/line/description caps, 1-level relative links, `registry/skills.json`, `bundles/*.json`, `profiles/{standalone,harness}.json`, SPDX allowlist, pinned commit SHAs / `OFFICIAL_DOCS_REV`, canonical path uniqueness, DAG acyclicity on `requiredSkills`, and banned unsafe patterns (`curl | sh`, `Invoke-Expression`, `npx --yes`, `AGENTS.md` mutation).
   - **Mandatory Phase 3 Validator & Packaging Acceptance Criteria (Carried Forward from Phase 1 & Phase 2 Evaluator Findings)**:
     1. Keep `summary.totalBundles` / `summary.totalProposedSkills` checks inside the reusable validator function (`DONE` in `tests/research-inventory.test.mjs`; enforce same pattern in `src/validator/`).
     2. Normalize/trim strings before boilerplate and enum comparisons (`DONE` in `tests/research-inventory.test.mjs`; enforce in `src/validator/`).
     3. Validate `OFFICIAL_DOCS_REV` / official-docs revision format on original `AUTHOR` entries (`DONE` in `tests/research-inventory.test.mjs`; enforce in `src/validator/`).
     4. Add cross-field consistency checks binding `origin.originType` to `strategy` and forbidding consolidated/merged records from holding independent skill priority states (Phase 2A non-blocking #2).
     5. Enforce path-traversal, symlink/Windows junction rejection, and destination containment unit tests for all file-reading helpers (Section 3.4).
     6. Ensure MIT reused/adapted skills include upstream copyright + MIT permission notice inside each standalone installable skill directory (`NOTICE.txt` or `LICENSE.txt`) alongside root `THIRD_PARTY_LICENSES.md` (Phase 2B non-blocking #2).
   - Author minimal `profiles/standalone.json`, `profiles/harness.json`, initial `registry/skills.json`, and initial `bundles/{core,backend}.json` referencing the 3 representative skills.
2. **Feature `phase-3b-representative-skills`**:
   - Author the 3 Gate A approved representative skills (one per primary type):
     1. `skills/core/project-ideation/SKILL.md` (`PROCESS`, `ADAPT` from MIT `addyosmani/idea-refine` + `obra/superpowers/brainstorming`, stripped of telemetry/Claude coupling/auto-commits, with feasibility, POC, risk register, decision log, human approval, and non-implementing handoff).
     2. `skills/backend/fastapi/SKILL.md` (`KNOWLEDGE`, research-driven `AUTHOR` from official FastAPI + Pydantic v2 docs, Apache-2.0, with explicit-trigger `references/`).
     3. `skills/core/code-review/SKILL.md` (`EVALUATION`, `ADAPT` from MIT `addyosmani/code-review-and-quality`, aligned with Harness read-only Checker boundaries).
   - Update `NOTICE`, `THIRD_PARTY_LICENSES.md`, and `registry/skills.json` with exact component attributions, context metrics, and `STATIC_VALIDATED` status.
3. **Feature `phase-3c-pilot-and-runtime-validation`**:
   - Execute the **10-point Live Antigravity Runtime Validation Plan** (`docs/RUNTIME_VALIDATION_PLAN.md`) on Fixture S & Fixture H (or record `UNKNOWN`/`NOT_RUN` honestly if live runtime access is unavailable).
   - Execute the **Early Phase 3 Behavioral Evaluation Pilot** (`docs/EVALUATION.md`) using `evals/scenarios/{project-ideation,fastapi,code-review}.json` (DeepSeek A/B target where available; `NOT_RUN`/`BLOCKED` honestly otherwise).
   - Stop at **Gate C (Representative Skill & Validation Gate)** for human review before scaling to the remaining 24 V1 skills.

## 3. Phases 4–9 High-Level Backlog (Post-Gate C)
- **Phase 4 — Remaining Core Engineering V1 (10 Distinct Skills)**: `requirement-analysis`, `system-design`, `implementation-planning`, `technical-research`, `systematic-debugging`, `refactoring`, `testing-strategy`, `verification`, `technical-documentation`, `architecture-decision` (retained standalone per Decision A3).
- **Phase 5A — AI Engineering V1 (5 Distinct Skills)**: `llm-integration`, `prompt-engineering`, `context-engineering`, `structured-output` (retained standalone per Decision A3), `llm-evaluation`.
- **Phase 5B — Backend, Frontend, Testing & Security V1 (7 Distinct Skills)**: `rest-api-design`, `authentication-authorization`, `typescript`, `react` (authored cleanly from `react.dev`; Vercel under Decision A2 hold), `unit-testing`, `integration-testing`, `security-review` (canonical owner `security`, referenced by `security` and `core`).
- **Phase 5C — Browser Extension V1 (2 Distinct Skills Covering 5 Capabilities)**: `browser-extension-development` (with explicit-trigger `references/` for approved V1 consolidations `content-script`, `dom-observation`, `browser-messaging`) and `browser-extension-security`.
- **Phase 6–7**: Full V1 Antigravity/Harness integration checks & expanded Scenarios A–J behavioral evaluations.
- **Phase 8 (Gate D)**: Minimal zero-dep Node.js installer (`list`, `validate`, `doctor`, `install --profile standalone|harness --bundles ... --dry-run`) enforcing all 6 security controls in `docs/BUNDLES_AND_PROFILES.md`.
- **Phase 9 (Gate E)**: Pilot readiness & release documentation; remote Git push/publish remain blocked pending explicit separate human approval.
- **V2 / V3 Catalog (`86` Remaining Distinct Skills)**: 47 distinct V2 + 39 distinct V3 skills (`113 - 27 = 86`), plus 4 approved V2/V3 merges (`browser-service-worker`, `owasp-security`, `visual-design`, `regression-testing`).
