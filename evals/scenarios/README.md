# AntiKit Behavioral Evaluation Scenarios (`evals/scenarios/`)

> Status: `PROPOSED` (Phase 2 Scenario Specifications awaiting Gate B Approval; all scenarios currently `executionStatus: "NOT_RUN"` until Phase 3 pilot execution).

## Why `evals/scenarios/` Is Separate from `evaluations/` (`VERIFIED`)
Antigravity Harness V2 reserves root `evaluations/` for immutable Harness Maker-Checker verdict reports/records and excludes `evaluations/**` from `snapshotHash` (`node_modules/antigravity-harness/dist/src/shared/snapshot-hash.js`). Keeping AntiKit skill evaluation scenarios in `evals/scenarios/` ensures:
1. Every scenario specification is hashed into `snapshotHash` and validated by `harness scope-check`.
2. Zero naming or lifecycle collision with Harness immutable `evaluations/evaluation-*` files.
3. Zero modifications to Antigravity Harness Core.

## Phase 3 Representative Pilot Scenarios
- [`project-ideation.json`](project-ideation.json) — `PROCESS` representative skill (`eval-project-ideation`, `NOT_RUN`)
- [`fastapi.json`](fastapi.json) — `KNOWLEDGE` representative skill (`eval-fastapi`, `NOT_RUN`)
- [`code-review.json`](code-review.json) — `EVALUATION` representative skill (`eval-code-review`, `NOT_RUN`)

All scenarios conform to [`schemas/eval-scenario.schema.json`](../../schemas/eval-scenario.schema.json) and cover all 8 mandatory behavioral dimensions defined in [`docs/EVALUATION.md`](../../docs/EVALUATION.md) (`skill-activation`, `negative-activation`, `instruction-following`, `technical-correctness`, `output-quality`, `scope-compliance`, `context-consumption`, `harness-compatibility`), using DeepSeek as the initial A/B comparison target without introducing model-specific dependencies into skills.
