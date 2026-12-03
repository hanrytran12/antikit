# Plan — phase-6-integration-validation

## Goal
Validate all **27 distinct V1 skills** and **7 V1 bundles** across isolated Standalone (`Fixture S`) and Harness-Governed (`Fixture H`) integration suites (`tests/phase-6-integration.test.mjs`), author the turnkey human Antigravity Desktop App verification guide (`docs/MANUAL_NATIVE_VALIDATION.md`), publish `evals/reports/phase-6-integration-validation-2026-12-03.md` aligned 1:1 with `docs/RUNTIME_VALIDATION_PLAN.md` Checks 1–10 while preserving honest `compatibility.antigravity: "DOCS_VERIFIED"`, and apply the 2 Phase 5C non-blocking polish items.

## Acceptance Criteria
1. `tests/phase-6-integration.test.mjs` (`<200`L, LF) executes isolated `os.tmpdir()` **Fixture S (Standalone — zero Harness runtime)** and **Fixture H (Harness-Governed — executing both `bash init.sh` and `bash tools/audit-harness.sh .` with 18-file SHA-256 protected-file invariance)** covering all `27` distinct V1 skills, `7` V1 bundles, canonical `security-review` deduplication across `core + security`, 1-level vs. 2-level nested negative control, forward-slash reference containment, Decision B3 legal preservation across all `12` `ADAPT` skills, exact full-V1 measured footprints (`8,347` desc chars, `1,507` lines, `170,212` bytes, `31` refs / `89,951` bytes), and all `11` cross-skill activation-boundary pairs.
2. `docs/MANUAL_NATIVE_VALIDATION.md` (`<200`L, LF) provides concise, turnkey, reproducible manual verification steps for testing native `.agents/skills/` discovery, positive/negative activation, and selective reference loading in Antigravity Desktop App inside an isolated scratch workspace without touching unrelated workspaces or global config (Decision B7).
3. `evals/reports/phase-6-integration-validation-2026-12-03.md` (`<200`L, LF) records complete V1 Fixture S/H integration results, exact measured footprints vs. token estimates, 1:1 alignment with `docs/RUNTIME_VALIDATION_PLAN.md` Checks 1–10, and keeps all `27` skills honestly at `compatibility.antigravity: "DOCS_VERIFIED"` where live interactive App discovery remains `NOT_RUN`.
4. Phase 5C non-blocking polish (`src/validator/schema-rules.mjs` string/length guard on `absorbedCapabilities[].capabilityId`; `NOTICE` header alignment) plus `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-6-integration-validation.md`
- `src/validator/schema-rules.mjs`
- `NOTICE*`
- `skills/core/code-review/SKILL.md`
- `skills/core/verification/SKILL.md`
- `registry/skills.json`
- `tests/phase-3-fixtures.test.mjs`
- `tests/phase-6-integration.test.mjs`
- `docs/MANUAL_NATIVE_VALIDATION.md`
- `evals/reports/phase-6-integration-validation-2026-12-03.md`
- `feature_list.json`

## Verification Plan
- `npm run validate`
- `npm run check`
- `npm test`
- `bash init.sh`
- `bash tools/audit-harness.sh .`
- `bash tools/ci-verify.sh --static .`
- `bash tools/ci-verify.sh --state .`
- `npx harness scope-check --json`
- `npx harness verify --json`
