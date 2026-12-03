# Plan — phase-7-behavioral-evaluation

## Goal
Author Draft 2020-12 schema-compliant evaluation scenarios for all remaining `24` V1 skills (`27` per-skill scenarios total) plus multi-step cross-skill workflows (`evals/scenarios/cross-skill-workflows.json`), link `evaluation.scenarioPath` for all `27` skills in `registry/skills.json`, execute expanded controlled fresh-context baseline-vs-with-skill A/B evaluations (including repeated high-risk trials and cross-skill compositions) per Decision B8, complete an authentic evaluation-driven skill improvement loop preserving pre-fix evidence, and publish `evals/reports/phase-7-behavioral-evaluation-2026-12-03.md` plus `tests/phase-7-evals.test.mjs`.

## Acceptance Criteria
1. `evals/scenarios/` contains valid Draft 2020-12 schema-compliant scenarios for all `27` distinct V1 skills plus `evals/scenarios/cross-skill-workflows.json` (`28` total scenario files, pure LF), linked via `registry/skills.json` `evaluation.scenarioPath` (`27/27`) and validated by `src/validator/` and `tests/phase-7-evals.test.mjs`.
2. Expanded controlled fresh-context baseline-vs-with-skill evaluations (including repeated runs and cross-skill workflows) run per Decision B8 with exact model identity and workspace confounds documented, cleanly separating static validation, prompt-supplied alternative-model evaluation, `NOT_RUN` native Antigravity App discovery, and `BLOCKED`/`NOT_RUN` DeepSeek status.
3. At least one authentic evaluation-driven skill improvement cycle (real observed Arm B gap -> targeted generalizable skill edit + synced `contextBudget` -> fresh-context re-evaluation + preserved prior evidence) is documented in `evals/reports/phase-7-behavioral-evaluation-2026-12-03.md` (`<200`L, LF) without promoting skills to `EVALUATED` or fabricating DeepSeek/native evidence.
4. `npm run validate`, `npm run check`, `npm test`, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-7-behavioral-evaluation.md`
- `evals/scenarios/*.json`
- `evals/scenarios/README.md`
- `evals/reports/phase-7-behavioral-evaluation-2026-12-03.md`
- `skills/security/security-review/SKILL.md`
- `registry/skills.json`
- `tests/phase-6-integration.test.mjs`
- `tests/phase-7-evals.test.mjs`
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
