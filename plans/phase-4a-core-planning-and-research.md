# Plan — phase-4a-core-planning-and-research

## Goal
Implement the first 5 remaining Core Engineering V1 skills (`requirement-analysis`, `system-design`, `implementation-planning`, `technical-research`, `architecture-decision`) with crisp activation boundaries, progressive on-demand references, Decision B3 `LICENSE.txt`/`NOTICE.txt` compliance, updated `registry/skills.json`, `bundles/core.json`, `NOTICE`, and `THIRD_PARTY_LICENSES.md`, while resolving outstanding Phase 3B/3C non-blocking validator, test line-limit, and report polish items.

## Acceptance Criteria
1. `skills/core/{requirement-analysis,system-design,implementation-planning,technical-research,architecture-decision}/` exist and satisfy `docs/SKILL_STANDARD.md` (`<=350` desc chars, `<=250` lines target, `<500`L / `<=20,000`B cap, explicit negative triggers and reference load conditions, pure LF, zero banned patterns), with non-overlapping activation boundaries across `project-ideation`, `requirement-analysis`, `system-design`, `architecture-decision`, `implementation-planning`, and `technical-research`, and zero Harness lifecycle replacement.
2. `ADAPT` skills (`requirement-analysis`, `implementation-planning`, `architecture-decision`) preserve verbatim upstream MIT `LICENSE.txt` and detailed `NOTICE.txt` per Decision B3; `AUTHOR` skills (`system-design`, `technical-research`) use Apache-2.0 with `official-docs-2026-12-03` provenance; root `NOTICE` and `THIRD_PARTY_LICENSES.md` stay synchronized and `<200` lines.
3. Phase 3B/3C non-blocking polish items are resolved: `tests/validator.test.mjs` split using `tests/helpers/validator-fixture.mjs` (<170L), deterministic `skills[]` `id` sort enforced in `src/validator/schema-rules.mjs`, leading nested comment lookahead fixed in `src/validator/frontmatter.mjs`, `.txt` LF and `evals/` line-limit checks added in `scripts/verify-repo.mjs`, and typo fixed in `evals/reports/phase-3-behavioral-pilot-2026-12-03.md`.
4. `registry/skills.json` (8 sorted skills, exact measured `contextBudget`, `STATIC_VALIDATED`/`DOCS_VERIFIED`/`NOT_RUN`), `bundles/core.json`, `tests/core-skills.test.mjs`, and updated Phase 3 tests pass `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates with zero errors.

## Planned Files
- `plans/phase-4a-core-planning-and-research.md`
- `scripts/verify-repo.mjs`
- `src/validator/frontmatter.mjs`
- `src/validator/schema-rules.mjs`
- `evals/reports/phase-3-behavioral-pilot-2026-12-03.md`
- `skills/core/requirement-analysis/SKILL.md`
- `skills/core/requirement-analysis/references/spec-and-delta-templates.md`
- `skills/core/requirement-analysis/LICENSE.txt`
- `skills/core/requirement-analysis/NOTICE.txt`
- `skills/core/system-design/SKILL.md`
- `skills/core/system-design/references/architecture-tradeoff-checklist.md`
- `skills/core/implementation-planning/SKILL.md`
- `skills/core/implementation-planning/references/plan-and-task-templates.md`
- `skills/core/implementation-planning/LICENSE.txt`
- `skills/core/implementation-planning/NOTICE.txt`
- `skills/core/technical-research/SKILL.md`
- `skills/core/technical-research/references/source-audit-template.md`
- `skills/core/architecture-decision/SKILL.md`
- `skills/core/architecture-decision/references/adr-template-and-lifecycle.md`
- `skills/core/architecture-decision/LICENSE.txt`
- `skills/core/architecture-decision/NOTICE.txt`
- `registry/skills.json`
- `bundles/core.json`
- `NOTICE*`
- `THIRD_PARTY_LICENSES.md`
- `tests/helpers/validator-fixture.mjs`
- `tests/validator.test.mjs`
- `tests/representative-skills.test.mjs`
- `tests/phase-3-fixtures.test.mjs`
- `tests/core-skills.test.mjs`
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
