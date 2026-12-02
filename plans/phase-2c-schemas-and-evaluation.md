# Plan — phase-2c-schemas-and-evaluation

## Goal
Deliver AntiKit's canonical JSON Schemas (`skill-registry`, `bundle`, `profile`, `eval-scenario`), early-pilot evaluation methodology, representative Phase 3 evaluation scenarios cleanly isolated under snapshot-bound `evals/scenarios/`, live Antigravity runtime validation plan, revised Gate B implementation backlog (carrying forward all mandatory Phase 3 validator and packaging hardening criteria), and automated schema/specification validation tests — then stop cleanly at Gate B without implementing any Phase 3 representative skills.

## Acceptance Criteria
1. `schemas/skill-registry.schema.json`, `schemas/bundle.schema.json`, `schemas/profile.schema.json`, and `schemas/eval-scenario.schema.json` define strict JSON Schema Draft 2020-12 contracts aligned with `docs/REGISTRY_SPEC.md` (with `v1Release` aligned) and `docs/BUNDLES_AND_PROFILES.md`.
2. `docs/EVALUATION.md`, `docs/RUNTIME_VALIDATION_PLAN.md`, and `docs/IMPLEMENTATION_BACKLOG.md` (< 200 lines each, pure LF) define the early Phase 3 behavioral pilot (all 8 dimensions, DeepSeek initial target, A/B baseline-vs-with-skill comparison, honest `NOT_RUN`/`BLOCKED` handling), all 10 live Antigravity runtime validation checks, and the revised 27-distinct-V1 / 113-distinct-catalog backlog including mandatory Phase 3 validator & packaging criteria.
3. `evals/scenarios/README.md` (< 200 lines, pure LF) and representative scenario specs (`project-ideation.json`, `fastapi.json`, `code-review.json`) live cleanly outside Harness `evaluations/` (snapshot-bound) and cover positive activation, negative activation, instruction following, correctness, output quality, scope compliance, context consumption, and Harness compatibility.
4. `tests/phase-2-schemas.test.mjs` (< 200 lines, pure LF, named exports) validates all schemas, legal files, Phase 2 docs, and scenario specs with positive and fail-closed negative tests, zero Phase 3 representative skills or Harness Core changes exist, and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-2c-schemas-and-evaluation.md`
- `docs/REGISTRY_SPEC.md`
- `docs/EVALUATION.md`
- `docs/RUNTIME_VALIDATION_PLAN.md`
- `docs/IMPLEMENTATION_BACKLOG.md`
- `schemas/skill-registry.schema.json`
- `schemas/bundle.schema.json`
- `schemas/profile.schema.json`
- `schemas/eval-scenario.schema.json`
- `evals/scenarios/README.md`
- `evals/scenarios/project-ideation.json`
- `evals/scenarios/fastapi.json`
- `evals/scenarios/code-review.json`
- `tests/phase-2-schemas.test.mjs`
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
