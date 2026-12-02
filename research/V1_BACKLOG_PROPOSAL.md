# Phase 1 (Gate A Reconciled): Revised V1 Backlog Proposal & Decisions Log

> Status: `VERIFIED` (Gate A Approved with Modifications on 2026-12-03; Phase 2 in progress toward **Gate B**).

## 1. Revised V1 Scope & Prioritized Implementation Backlog (27 Distinct Skills = 30 V1 Capabilities)
Applying Gate A Decisions A3 & A4 restores `architecture-decision` and `structured-output` as independent V1 skills while keeping the 3 approved MV3 reference consolidations (`content-script`, `dom-observation`, `browser-messaging` inside `browser-extension-development`), yielding **27 distinct V1 skills + 3 consolidated V1 references = 30 V1 capabilities (100% coverage)**, and **113 distinct skills** across the full 12-bundle catalog (`120` capability entries minus `7` approved merges).

### Batch 0 — Phase 2 Architecture, Standards, Attribution & Schemas (Active -> Gate B)
- `phase-2a-gate-a-reconciliation`: Apply Gate A decisions A1-A6 across `research/`, resolve canonical `security-review` ownership, and harden validation tests (all 3 Phase 1 Evaluator non-blocking findings).
- `phase-2b-standards-and-licensing`: Root Apache-2.0 `LICENSE`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, updated `docs/ARCHITECTURE.md`, and foundational specs (`SKILL_STANDARD`, `REGISTRY_SPEC`, `BUNDLES_AND_PROFILES`, `LICENSING`, `ANTIGRAVITY_COMPATIBILITY`, `HARNESS_INTEGRATION`).
- `phase-2c-schemas-and-evaluation`: JSON Schemas (`schemas/{skill-registry,bundle,profile}.schema.json`), `docs/EVALUATION.md`, `docs/RUNTIME_VALIDATION_PLAN.md`, `docs/IMPLEMENTATION_BACKLOG.md`, snapshot-bound representative scenarios (`evals/scenarios/{project-ideation,fastapi,code-review}.json`), and schema validation tests.

### Batch 1 — Phase 3 Foundation, Representative Trio & Early Pilot (Gate C — Approved Trio)
1. `project-ideation` (`PROCESS`, `ADAPT` from `addyosmani/idea-refine` + `superpowers/brainstorming`, MIT)
2. `fastapi` (`KNOWLEDGE`, research-driven `AUTHOR` from official FastAPI + Pydantic v2 docs, Apache-2.0)
3. `code-review` (`EVALUATION`, `ADAPT` from `addyosmani/code-review-and-quality`, MIT)
Plus minimal `registry/skills.json`, initial `bundles/`, `profiles/`, zero-dependency `src/validator/`, **live Antigravity runtime validation**, and **early Phase 3 behavioral evaluation pilot** (DeepSeek A/B target where available; honest `NOT_RUN`/`BLOCKED` otherwise).

### Batch 2 — Phase 4 Core Engineering Bundle (Remaining 10 Distinct Skills)
- `requirement-analysis` (`ADAPT`, MIT), `system-design` (`AUTHOR`), `implementation-planning` (`ADAPT`, MIT), `technical-research` (`AUTHOR`), `systematic-debugging` (`ADAPT`, MIT), `refactoring` (`ADAPT`, MIT), `testing-strategy` (`AUTHOR`), `verification` (`ADAPT`, MIT), `technical-documentation` (`ADAPT`, MIT), `architecture-decision` (`ADAPT`, MIT — retained independently per Decision A3). (`core` bundle also references canonical `security-review` from `security`.)

### Batch 3 — Phase 5A AI Engineering V1 (5 Distinct Skills)
- `llm-integration` (`AUTHOR`), `prompt-engineering` (`AUTHOR`), `context-engineering` (`ADAPT`, MIT), `structured-output` (`AUTHOR` — retained independently per Decision A3), `llm-evaluation` (`AUTHOR`).

### Batch 4 — Phase 5B Backend, Frontend, Testing & Security V1 (7 Distinct Skills)
- Backend: `rest-api-design` (`ADAPT`, MIT), `authentication-authorization` (`AUTHOR`).
- Frontend: `typescript` (`AUTHOR`), `react` (`AUTHOR` from `react.dev`; Vercel under Decision A2 conservative hold).
- Testing & Security: `unit-testing` (`AUTHOR`), `integration-testing` (`AUTHOR`), `security-review` (`ADAPT`, MIT / Apache-2.0 — canonical owner `security`, referenced by `security` and `core`).

### Batch 5 — Phase 5C Browser Extension V1 (2 Distinct Skills Covering All 5 V1 Capabilities)
- `browser-extension-development` (`AUTHOR` from Chrome MV3 docs — includes approved V1 consolidated `references/` for `content-script`, `dom-observation`, `browser-messaging` with explicit load triggers, plus V2 `browser-service-worker`).
- `browser-extension-security` (`AUTHOR` from Chrome MV3 security/privacy docs).

*(Batch totals: `3 + 10 + 5 + 7 + 2 = 27` distinct V1 skills + `3` consolidated V1 references = `30` V1 capabilities.)*

### Batches 6-8 — Phases 6-9 (Full Integration, Expanded Evaluation, Installer Gate D, Pilot Readiness Gate E)
- Phase 6: Full V1 Antigravity & Harness integration verification.
- Phase 7: Expanded Scenarios A-J behavioral evaluations & cross-skill composition checks.
- Phase 8 (Gate D): Minimal zero-dep Node.js installer with path-containment, symlink/junction guards, SHA-256 manifest, user-modification preservation, `--dry-run`, and idempotency.
- Phase 9 (Gate E): Release & pilot-readiness docs (remote push/publish require explicit separate human approval).

## 2. Recorded Gate A Human Decisions (2026-12-03 — `VERIFIED`)
1. **A1 — Repository License**: **APPROVED Apache-2.0** for original AntiKit artifacts; preserve upstream component licenses and notices without relicensing.
2. **A2 — Vercel License Hold**: **APPROVED Option A (Conservative Hold)**; note absence of root `LICENSE` is not conclusive proof of non-licensing; reconsider periodically.
3. **A3 — V1 Consolidations**: **APPROVED WITH MODIFICATIONS** — approved 3 MV3 merges (`content-script`, `dom-observation`, `browser-messaging`); rejected `architecture-decision` and `structured-output` merges -> **27 distinct V1 skills**.
4. **A4 — Full Catalog Consolidations**: **APPROVED WITH MODIFICATIONS** — approved 4 more merges (`browser-service-worker`, `visual-design`, `owasp-security`, `regression-testing`); rejected 4 (`responsive-design`, `dashboard-design`, `embedding-retrieval`, `deployment-strategy`); single canonical `security-review` referenced by `security` and `core` -> **113 distinct catalog skills** (exact verified count; no manipulation).
5. **A5 — Phase 3 Representative Trio**: **APPROVED** (`project-ideation`, `fastapi`, `code-review`; not implemented during Phase 2).
6. **A6 — Local Git Initialization**: **APPROVED WITH BOUNDARIES** — local `git init` and approved local commits on `main` authorized (`a9c06b5` Phase 0-1 baseline committed); zero remote pushes, releases, or publishing permitted without separate authorization.

## 3. Remaining Open Operational Items (To Resolve in Phase 3)
1. **Live Antigravity Runtime Access (`UNKNOWN` / `NOT_RUN`)**: Confirm `agy` CLI or Antigravity App availability during Phase 3 live runtime validation (`docs/RUNTIME_VALIDATION_PLAN.md`); keep `UNKNOWN`/`NOT_RUN` if unavailable.
2. **DeepSeek Evaluation Access (`NOT_RUN`)**: Confirm model/API configuration for the Phase 3 behavioral pilot (`docs/EVALUATION.md`); report `NOT_RUN`/`BLOCKED` honestly if unavailable.
