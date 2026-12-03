# AntiKit Revised Implementation Backlog (Three-Gate Milestone Roadmap)

> Status: `VERIFIED` (Phase 2 Approved Baseline; **Three-Gate Simplification** Active: Gate A `APPROVED` -> Gate B `IN PROGRESS` -> Gate C `PROPOSED`).

## 1. Revised Three-Gate Human Approval Structure (`VERIFIED`)
Supersedes the earlier 5-gate structure without altering, weakening, or bypassing Antigravity Harness V2 runtime quality gates:
- **Gate A — Research Approval (`APPROVED`)**: Phases 0–1 research, licensing, catalog scope (`12` bundles, `120` capability entries -> `113` distinct skills, `7` approved merges, `27` distinct V1 + `3` consolidated V1 = `30` V1 capabilities, canonical `security-review` referenced by `security` and `core`).
- **Gate B — Foundation Approval (`IN PROGRESS`)**: Phase 2 standards/schemas (`APPROVED`) + Phase 3A/3B/3C (validator, minimal manifests, 3 representative skills, available runtime validation & early behavioral pilot). Proceed autonomously across 3A -> 3B -> 3C upon Harness quality gate PASS, then **stop at consolidated Gate B**.
- **Gate C — Final Release Approval (`PROPOSED`)**: Phases 4–9 executed autonomously under Harness quality gates after explicit Gate B approval (remaining 24 distinct V1 skills, integration validation, expanded evaluation, safe minimal installer, pilot readiness), stopping at Gate C before final release or any remote Git/publishing operation.

## 2. Phase 3 — Consolidated Foundation Milestone (Active -> Gate B)
1. **Feature `phase-3a-validator-and-manifests`**:
   - Implement zero-dependency `src/validator/` (`path-safety.mjs`, `frontmatter.mjs`, `schema-rules.mjs`, `manifest-rules.mjs`, `index.mjs` — explicitly scoped to the AntiKit schema subset, not claiming a full general-purpose Draft 2020-12 engine).
   - Enforce all mandatory validator & security criteria (carried forward from Phases 1–2):
     1. Keep `totalBundles`/`totalProposedSkills` inside reusable inventory validators and enforce integer/range checks on `contextBudget` and `contextBudgetChecks`.
     2. Normalize/trim strings before boilerplate and enum comparisons.
     3. Validate `OFFICIAL_DOCS_REV` on `AUTHOR` entries and 40-char SHAs on `REUSE`/`ADAPT`.
     4. Enforce cross-field bindings (`originType` <-> `strategy`, `priority` validity, `PLANNED` skills forbidden in `bundles[].skills`, `EVALUATED` requires `behavioralStatus === "PASS"`, `RELEASE_READY` requires `staticStatus === "PASS"`, `behavioralStatus === "PASS"`, and `compatibility.antigravity === "RUNTIME_VERIFIED"`).
     5. Enforce path-traversal, symlink/Windows junction rejection, and destination containment unit tests per `docs/HARNESS_INTEGRATION.md` Section 4 and `docs/BUNDLES_AND_PROFILES.md` Section 4.
     6. Enforce Decision B3 separation of `LICENSE.txt` (`licenseFilePath`) and `NOTICE.txt` (`noticeFilePath`) and standalone preservation of both legally required files inside distributed skill directories.
   - Author minimal `registry/skills.json` (`skills: []`, zero fake placeholders), `bundles/{core,backend}.json` (`skills: []`, `plannedSkills` separated), and `profiles/{standalone,harness}.json`.
2. **Feature `phase-3b-representative-skills`**:
   - Implement the 3 approved representative skills (`skills/core/project-ideation/`, `skills/backend/fastapi/`, `skills/core/code-review/`) with explicit reference load triggers, preserved `LICENSE.txt` & `NOTICE.txt`, updated `NOTICE`/`THIRD_PARTY_LICENSES.md`, and promoted `registry/skills.json` + `bundles/{core,backend}.json` (`status: "STATIC_VALIDATED"`, `behavioralStatus: "NOT_RUN"`, `compatibility.antigravity: "DOCS_VERIFIED"`).
3. **Feature `phase-3c-pilot-and-runtime-validation`**:
   - Record environment capability discovery (Decision B4), run automated isolated scratch-fixture verification (Fixture S & Fixture H), execute available controlled fresh-context baseline-vs-with-skill behavioral pilot strictly distinguished from native Antigravity discovery, and record honest `NOT_RUN`/`UNKNOWN`/`BLOCKED` statuses & reproducible procedures for unavailable native Antigravity CLI/App or DeepSeek checks. **Stop at consolidated Gate B.**

## 3. Phases 4–9 — Post-Gate B V1 Release Milestone (Stopped Until Gate B -> Gate C)
- **Phase 4 — Remaining Core Engineering V1 (10 Distinct Skills)**: `requirement-analysis`, `system-design`, `implementation-planning`, `technical-research`, `systematic-debugging`, `refactoring`, `testing-strategy`, `verification`, `technical-documentation`, `architecture-decision`.
- **Phase 5A — AI Engineering V1 (5 Distinct Skills)**: `llm-integration`, `prompt-engineering`, `context-engineering`, `structured-output`, `llm-evaluation`.
- **Phase 5B — Backend, Frontend, Testing & Security V1 (7 Distinct Skills)**: `rest-api-design`, `authentication-authorization`, `typescript`, `react` (authored cleanly from `react.dev`; Vercel under Decision A2 conservative hold), `unit-testing`, `integration-testing`, `security-review` (canonical owner `security`, referenced by `security` and `core`).
- **Phase 5C — Browser Extension V1 (2 Distinct Skills Covering 5 Capabilities)**: `browser-extension-development` (explicit-trigger `references/` for `content-script`, `dom-observation`, `browser-messaging`) and `browser-extension-security`.
- **Phases 6–7**: Full V1 Antigravity/Harness integration & expanded Scenarios A–J behavioral evaluations.
- **Phase 8**: Minimal zero-dependency Node.js installer (`standalone` & `harness` profiles) enforcing all 6 security controls in `docs/BUNDLES_AND_PROFILES.md` Section 4 and preserving `LICENSE.txt` + `NOTICE.txt` inside installed skill directories.
- **Phase 9**: Pilot readiness & release documentation -> **Stop at Gate C (Final Release Approval)** before any remote push, package publish, or public release.
- **V2 / V3 Catalog (`86` Remaining Distinct Skills)**: `47` distinct V2 + `39` distinct V3 skills (`113 - 27 = 86`), plus `4` approved V2/V3 merges (`browser-service-worker`, `owasp-security`, `visual-design`, `regression-testing`).
