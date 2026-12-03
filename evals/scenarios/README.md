# AntiKit Behavioral Evaluation Scenarios (`evals/scenarios/`)

> Status: `VERIFIED` (Phase 7 Complete Scenario Suite — `28` Draft 2020-12 scenarios covering all `27` distinct V1 skills plus multi-step cross-skill workflows; all scenarios remain `executionStatus: "NOT_RUN"` while DeepSeek and live native Antigravity Desktop App discovery remain `BLOCKED`/`NOT_RUN` per Decisions B7/B8).

## Why `evals/scenarios/` Is Separate from `evaluations/` (`VERIFIED`)
Antigravity Harness V2 reserves root `evaluations/` for immutable Harness Maker-Checker verdict reports/records and excludes `evaluations/**` from `snapshotHash`. Keeping AntiKit skill evaluation scenarios in `evals/scenarios/` guarantees:
1. Every scenario specification is hashed into `snapshotHash` and validated by `npm run validate` and `npx harness scope-check`.
2. Zero naming or lifecycle collision with Harness immutable `evaluations/evaluation-*` files.
3. Zero modifications to Antigravity Harness Core.

## Scenario Coverage (`28` Schema-Valid Files)
- **Phase 3 Representative Pilot (`3`)**: `project-ideation.json` (`PROCESS`), `fastapi.json` (`KNOWLEDGE`), `code-review.json` (`EVALUATION`).
- **Phase 7 Remaining Core Engineering (`10`)**: `architecture-decision.json`, `implementation-planning.json`, `refactoring.json`, `requirement-analysis.json`, `system-design.json`, `systematic-debugging.json`, `technical-documentation.json`, `technical-research.json`, `testing-strategy.json`, `verification.json`.
- **Phase 7 AI Engineering (`5`)**: `context-engineering.json`, `llm-evaluation.json`, `llm-integration.json`, `prompt-engineering.json`, `structured-output.json`.
- **Phase 7 Backend, Frontend, Testing, Security & Browser Extension (`9`)**: `authentication-authorization.json`, `rest-api-design.json`, `react.json`, `typescript.json`, `integration-testing.json`, `unit-testing.json`, `security-review.json`, `browser-extension-development.json`, `browser-extension-security.json`.
- **Phase 7 Cross-Skill Workflows (`1`)**: `cross-skill-workflows.json` (multi-step composition, negative trigger, and Harness governance checks).

All `28` scenarios conform to [`schemas/eval-scenario.schema.json`](../../schemas/eval-scenario.schema.json), cover all `8` dimensions in [`docs/EVALUATION.md`](../../docs/EVALUATION.md), and target DeepSeek as the initial primary benchmark while keeping skills strictly model-agnostic. See [`evals/reports/phase-7-behavioral-evaluation-2026-12-03.md`](../reports/phase-7-behavioral-evaluation-2026-12-03.md) for controlled alternative-model A/B results and evaluation-driven improvements.
