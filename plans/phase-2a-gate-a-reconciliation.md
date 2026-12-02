# Plan — phase-2a-gate-a-reconciliation

## Goal
Reconcile all Phase 0-1 research artifacts with approved Gate A human decisions (A1-A6), establish canonical single-source skill ownership (resolving `security-review` across `security` and `core` bundles), recalculate exact inventory counts (`120` proposed capability entries, `7` approved merges, `113` distinct skills, `27` distinct V1 + `3` consolidated V1 = `30` V1 capabilities), and harden repository and research-inventory validation tests.

## Acceptance Criteria
1. `research/skill-inventory.json` and `research/SKILL_INVENTORY.md` reflect Gate A decisions A1-A4: `Apache-2.0` for original AntiKit entries, `7` approved `MERGE` consolidations, `6` rejected consolidations restored as independent skills, canonical `security-review` owned by `security` and referenced by `["security", "core"]`, `113` distinct catalog skills, and `27` distinct V1 + `3` consolidated V1 skills.
2. `research/GAP_ANALYSIS.md`, `research/LICENSE_AUDIT.md`, `research/ARCHITECTURE_PROPOSAL.md`, `research/V1_BACKLOG_PROPOSAL.md`, `research/COMPATIBILITY_REPORT.md`, and `research/REPOSITORY_ASSESSMENT.md` accurately record approved decisions, rejected proposals, nuanced Vercel conservative hold rationale, sanitized workspace path references, and local Git baseline without modifying historical `evaluations/*`.
3. `tests/research-inventory.test.mjs` resolves all 3 Phase 1 Evaluator non-blocking findings (`summary.totalBundles`/`totalProposedSkills` inside `validateSkillInventoryData`, trimmed boilerplate check, `OFFICIAL_DOCS_REV` enforced on `AUTHOR`), validates multi-bundle canonical ownership (`bundles[]`), and includes negative regression assertions for every check.
4. `scripts/verify-repo.mjs` (and `tests/repo-baseline.test.mjs`) enforces LF and `< 200`-line hygiene across `docs`, `research`, `scripts`, `src`, `tests`, and `plans` (plus LF on extensionless legal files `LICENSE`/`NOTICE` and `.js` files) without modifying Harness Core, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-2a-gate-a-reconciliation.md`
- `research/skill-inventory.json`
- `research/SKILL_INVENTORY.md`
- `research/GAP_ANALYSIS.md`
- `research/LICENSE_AUDIT.md`
- `research/ARCHITECTURE_PROPOSAL.md`
- `research/V1_BACKLOG_PROPOSAL.md`
- `research/COMPATIBILITY_REPORT.md`
- `research/REPOSITORY_ASSESSMENT.md`
- `scripts/verify-repo.mjs`
- `tests/repo-baseline.test.mjs`
- `tests/research-inventory.test.mjs`
- `feature_list.json`

## Verification Plan
- `npm run check`
- `npm test`
- `bash init.sh`
- `bash tools/audit-harness.sh .`
- `bash tools/ci-verify.sh --static .`
- `bash tools/ci-verify.sh --state .`
- `npx harness scope-check --json`
- `npx harness verify --json`
