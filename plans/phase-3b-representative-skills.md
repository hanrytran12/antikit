# Plan — phase-3b-representative-skills

## Goal
Implement AntiKit's three Gate A/B approved representative skills (`project-ideation` PROCESS, `fastapi` KNOWLEDGE, `code-review` EVALUATION) with progressive on-demand references, Decision B3 `LICENSE.txt` and `NOTICE.txt` separation, accurate root `NOTICE` and `THIRD_PARTY_LICENSES.md` updates, registry/bundle integration (`status: "STATIC_VALIDATED"`, `compatibility.antigravity: "DOCS_VERIFIED"`, `evaluation.behavioralStatus: "NOT_RUN"`), Phase 3A non-blocking validator refinements, and automated structural/content verification tests.

## Acceptance Criteria
1. `skills/core/project-ideation/` (`PROCESS`, `ADAPT` from MIT `addyosmani/agent-skills` + `obra/superpowers`), `skills/backend/fastapi/` (`KNOWLEDGE`, research-driven `AUTHOR` from official FastAPI + Pydantic v2 docs, Apache-2.0), and `skills/core/code-review/` (`EVALUATION`, `ADAPT` from MIT `addyosmani/agent-skills`) satisfy `docs/SKILL_STANDARD.md` (`description <= 350` chars with explicit negative trigger, `SKILL.md <= 250` lines target and `< 500` hard cap, explicit conditional reference load triggers, zero banned patterns, zero Harness conflicts).
2. Adapted skills (`project-ideation`, `code-review`) include both `LICENSE.txt` (verbatim upstream MIT license texts) and `NOTICE.txt` (upstream copyright, attribution, pinned 40-char SHA, and modification summary) per Decision B3, while root `NOTICE` and `THIRD_PARTY_LICENSES.md` are updated accurately.
3. `registry/skills.json` and `bundles/{core,backend}.json` register all 3 implemented skills with exact measured `contextBudget` metrics, `status: "STATIC_VALIDATED"`, `compatibility.antigravity: "DOCS_VERIFIED"`, and `evaluation.behavioralStatus: "NOT_RUN"` (never prematurely claiming `RUNTIME_VERIFIED` or `EVALUATED`).
4. Phase 3A non-blocking validator refinements are integrated cleanly into `src/validator/` and `docs/IMPLEMENTATION_BACKLOG.md`, and `npm run validate`, `npm run check`, `npm test` (including `tests/representative-skills.test.mjs`), and all mandatory Harness gates exit 0.

## Planned Files
- `plans/phase-3b-representative-skills.md`
- `src/validator/frontmatter.mjs`
- `src/validator/schema-rules.mjs`
- `src/validator/index.mjs`
- `docs/IMPLEMENTATION_BACKLOG.md`
- `skills/core/project-ideation/SKILL.md`
- `skills/core/project-ideation/references/ideation-artifact-templates.md`
- `skills/core/project-ideation/LICENSE.txt`
- `skills/core/project-ideation/NOTICE.txt`
- `skills/backend/fastapi/SKILL.md`
- `skills/backend/fastapi/references/async-lifespan-and-db.md`
- `skills/backend/fastapi/references/testing-security-and-errors.md`
- `skills/core/code-review/SKILL.md`
- `skills/core/code-review/references/review-checklist-and-remedies.md`
- `skills/core/code-review/LICENSE.txt`
- `skills/core/code-review/NOTICE.txt`
- `registry/skills.json`
- `bundles/core.json`
- `bundles/backend.json`
- `NOTICE*`
- `THIRD_PARTY_LICENSES.md`
- `tests/validator.test.mjs`
- `tests/representative-skills.test.mjs`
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
