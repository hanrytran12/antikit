# Phase 1: V1 Backlog Proposal, Open Questions, and Gate A Decisions

> Status: `PROPOSED` — Requires Explicit Human Approval at **Gate A (Research Approval)** before Phase 2 or any skill authoring begins.

## 1. Proposed V1 Scope & Prioritized Implementation Backlog
Section 22 proposes 30 V1 skills. Based on Phase 1 overlap analysis and Antigravity's 20,000-token shared customization budget, we recommend implementing **25 distinct V1 skills** that preserve **100% of all 30 proposed V1 capabilities** via 5 progressive-disclosure `references/` consolidations (full 30-standalone option also retained for Gate A choice).

### Batch 0 — Phase 2 Architecture & Standards (Gate B)
- Finalize `docs/SKILL_STANDARD.md`, `docs/BUNDLES.md`, `docs/EVALUATION.md`, `docs/LICENSING.md`, `docs/HARNESS_INTEGRATION.md`, `NOTICE`, `THIRD_PARTY_LICENSES.md`, and registry/bundle JSON schemas.

### Batch 1 — Phase 3 Foundation & 3 Representative Skills (Gate C)
Validates the entire AntiKit standard, registry, static validator, and evaluation scenario format before scaling:
1. `project-ideation` (`PROCESS`, `ADAPT` from `addyosmani/idea-refine` + `superpowers/brainstorming`, MIT)
2. `fastapi` (`KNOWLEDGE`, `AUTHOR` from official FastAPI + Pydantic v2 docs)
3. `code-review` (`EVALUATION`, `ADAPT` from `addyosmani/code-review-and-quality`, MIT)
Plus minimal `registry/skills.json`, initial `bundles/`, and zero-dependency `src/validator/`.

### Batch 2 — Phase 4 Core Engineering Bundle (Remaining 9 Distinct Skills)
- `requirement-analysis` (`ADAPT`, MIT), `system-design` (`AUTHOR`), `implementation-planning` (`ADAPT`, MIT), `technical-research` (`AUTHOR`), `systematic-debugging` (`ADAPT`, MIT), `refactoring` (`ADAPT`, MIT), `testing-strategy` (`AUTHOR`), `verification` (`ADAPT`, MIT), `technical-documentation` (`ADAPT`, MIT — absorbs `architecture-decision` as `references/adr-workflow.md` if approved).

### Batch 3 — Phase 5A AI Engineering V1 (4 Distinct Skills, Covering All 5 V1 Capabilities)
- `llm-integration` (`AUTHOR` — absorbs `structured-output` as `references/structured-outputs.md` if approved)
- `prompt-engineering` (`AUTHOR`)
- `context-engineering` (`ADAPT` from `addyosmani/context-engineering`, MIT)
- `llm-evaluation` (`AUTHOR` — clean tool-agnostic eval methodology)

### Batch 4 — Phase 5B Backend, Frontend, Testing & Security V1 (7 Distinct Skills)
- Backend: `rest-api-design` (`ADAPT`, MIT), `authentication-authorization` (`AUTHOR`)
- Frontend: `typescript` (`AUTHOR`), `react` (`AUTHOR` from `react.dev`, or `ADAPT` if Gate A clears Vercel license)
- Testing & Security: `unit-testing` (`AUTHOR`), `integration-testing` (`AUTHOR`), `security-review` (`ADAPT` from `awesome-copilot/security-review` MIT + `openai/security-best-practices` Apache-2.0)

### Batch 5 — Phase 5C Browser Extension V1 (2 Distinct Skills, Covering All 5 V1 Capabilities)
- `browser-extension-development` (`AUTHOR` from Chrome MV3 docs — absorbs `content-script`, `dom-observation`, `browser-messaging` + `browser-service-worker` as progressive `references/` if approved)
- `browser-extension-security` (`AUTHOR` from Chrome MV3 security/privacy docs)

### Batches 6-8 — Phases 6-9 (Integration, Evaluation, Distribution Gate D, Pilot Readiness Gate E)
- Phase 6: Validate `.agents/skills/` discovery & Harness non-interference (including manual Antigravity App/CLI runtime verification).
- Phase 7: Execute static + available behavioral evaluation scenarios (Scenarios A-J; DeepSeek comparative runs if API/model access is configured).
- Phase 8 (Gate D): Minimal zero-dep Node.js installer (`list`, `validate`, `doctor`, `install --profile standalone|harness --bundles ... --dry-run`) with SHA-256 manifest tracking and conflict protection.
- Phase 9 (Gate E): Release & pilot-readiness documentation (no automatic pilot app implementation).

## 2. Open Questions
1. **Live Antigravity Runtime Testing**: Do we have `agy` CLI or Antigravity App available for live discovery smoke testing in Phase 3/6, or should runtime discovery stay documented as a manual verification checklist until Phase 6?
2. **DeepSeek Evaluation Target**: How will DeepSeek comparative behavioral evals be executed in Phase 7 (Antigravity model selection, local API endpoint, or deferred as `NOT_RUN` until credentials are provided)?
3. **Harness `skills/` vs `.agents/skills/`**: Should AntiKit keep Harness's root `skills/harness-creator/SKILL.md` untouched while installing AntiKit skills strictly into `.agents/skills/` (recommended, zero Harness Core changes), or propose an upstream PR to `antigravity-harness` separately?
4. **Git Initialization & Commits**: Workspace `d:\antikit` has no `.git` directory yet. When would you like to authorize `git init` and initial commits (including `git update-index --chmod=+x` for Linux CI)?

## 3. Required Human Approvals at Gate A (Research Approval)
Please confirm your decisions on the following 6 items before Phase 2 starts:
1. **Original AntiKit Repository License (Section 10)**: Approve **Apache-2.0 (Recommended)** or **MIT** (with Apache-2.0 retained on Apache-adapted components) for original AntiKit material.
2. **Vercel License Hold (`vercel-labs/agent-skills`)**: Approve our conservative hold (**Option A — Recommended**: `AUTHOR` `react`/`nextjs`/`react-native` from official docs until Vercel adds a root `LICENSE` file) vs **Option B**: permit adapting the 4 skills that declare `license: MIT` in YAML frontmatter + README.
3. **V1 Skill Consolidations (30 -> 25 distinct skills, 100% capability coverage)**: Approve merging `architecture-decision` -> `technical-documentation`, `structured-output` -> `llm-integration`, and `content-script` + `dom-observation` + `browser-messaging` -> `browser-extension-development` (`references/`), OR instruct keeping all 30 as separate standalone skills.
4. **Full Catalog Consolidations (120 -> 107 distinct skills)**: Approve the remaining 8 V2/V3 merges documented in `research/GAP_ANALYSIS.md`.
5. **Phase 3 Representative Skills**: Confirm `project-ideation` (`PROCESS`), `fastapi` (`KNOWLEDGE`), and `code-review` (`EVALUATION`) as the Phase 3 validation trio.
6. **Git Repository Initialization**: Authorize (or defer) `git init` and committing Phase 0-1 artifacts under `d:\antikit`.
