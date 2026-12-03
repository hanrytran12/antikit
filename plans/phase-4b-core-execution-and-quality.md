# Plan — phase-4b-core-execution-and-quality

## Goal
Implement the remaining 5 Core Engineering V1 skills (`systematic-debugging`, `refactoring`, `testing-strategy`, `verification`, `technical-documentation`), completing all 12 owned Core V1 skills (`13` total registered skills including `fastapi`), with Decision B3 `LICENSE.txt`/`NOTICE.txt` compliance, updated `registry/skills.json`, `bundles/core.json`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, expanded `tests/core-skills.test.mjs`, and explicit `.txt`/`evals/` checks in `tests/repo-baseline.test.mjs`.

## Acceptance Criteria
1. `skills/core/{systematic-debugging,refactoring,testing-strategy,verification,technical-documentation}/` exist and satisfy `docs/SKILL_STANDARD.md` (`<=350` desc chars, `<=250`L target, `<500`L/`<=20,000`B cap, explicit negative triggers & conditional ref triggers, pure LF, zero banned patterns) with non-overlapping boundaries (`verification` advisory-only vs Harness quality enforcement; `technical-documentation` vs `architecture-decision`; `testing-strategy` vs `unit-testing`/`integration-testing`).
2. `ADAPT` skills (`systematic-debugging`, `refactoring`, `verification`, `technical-documentation`) preserve verbatim upstream MIT `LICENSE.txt` and `NOTICE.txt` per Decision B3; `AUTHOR` skill (`testing-strategy`) uses Apache-2.0 (`official-docs-2026-12-03`); root `NOTICE` and `THIRD_PARTY_LICENSES.md` stay synchronized and `<200` lines.
3. `registry/skills.json` (13 sorted skills, exact measured `contextBudget`, `STATIC_VALIDATED`/`DOCS_VERIFIED`/`NOT_RUN`) and `bundles/core.json` (all 12 owned Core V1 skills in `skills[]`, only `security-review` in `plannedSkills`) pass `npm run validate`.
4. `tests/core-skills.test.mjs`, `tests/repo-baseline.test.mjs`, `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-4b-core-execution-and-quality.md`
- `skills/core/systematic-debugging/SKILL.md`
- `skills/core/systematic-debugging/references/debugging-techniques.md`
- `skills/core/systematic-debugging/LICENSE.txt`
- `skills/core/systematic-debugging/NOTICE.txt`
- `skills/core/refactoring/SKILL.md`
- `skills/core/refactoring/references/simplification-patterns.md`
- `skills/core/refactoring/LICENSE.txt`
- `skills/core/refactoring/NOTICE.txt`
- `skills/core/testing-strategy/SKILL.md`
- `skills/core/testing-strategy/references/regression-and-flakiness.md`
- `skills/core/verification/SKILL.md`
- `skills/core/verification/references/verification-matrix.md`
- `skills/core/verification/LICENSE.txt`
- `skills/core/verification/NOTICE.txt`
- `skills/core/technical-documentation/SKILL.md`
- `skills/core/technical-documentation/references/doc-templates-and-drift.md`
- `skills/core/technical-documentation/LICENSE.txt`
- `skills/core/technical-documentation/NOTICE.txt`
- `registry/skills.json`
- `bundles/core.json`
- `NOTICE*`
- `THIRD_PARTY_LICENSES.md`
- `tests/core-skills.test.mjs`
- `tests/repo-baseline.test.mjs`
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
