# Plan — phase-3c-pilot-and-runtime-validation

## Goal
Execute Phase 3C runtime capability discovery, isolated scratch-fixture validation (`Fixture S` standalone and `Fixture H` Harness-governed), a controlled fresh-context baseline-vs-with-skill preliminary behavioral pilot strictly distinguished from native Antigravity discovery, and honest `NOT_RUN`/`BLOCKED` reporting for unavailable native Antigravity CLI/App and DeepSeek checks — while incorporating Phase 3B non-blocking polish items and preserving all 3 skills honestly at `STATIC_VALIDATED` / `DOCS_VERIFIED` / `behavioralStatus: "NOT_RUN"`.

## Acceptance Criteria
1. Automated isolated scratch-fixture suite (`tests/phase-3-fixtures.test.mjs`, <200 lines, pure LF) validates flattened `.agents/skills/{code-review,fastapi,project-ideation}/` layout in `os.tmpdir()` without mutating `d:\antikit` or unrelated workspaces: 1-level vs nested 2-level negative control, forward-slash reference resolution, Windows path safety, standalone Decision B3 `LICENSE.txt`/`NOTICE.txt` preservation, Fixture H `bash tools/audit-harness.sh .` non-interference with SHA-256 protected-path invariance, and exact measured context/byte/description footprints.
2. `evals/reports/phase-3-runtime-validation-2026-12-03.md` (<200 lines, pure LF) documents verified host capability discovery (Antigravity App present, `agy` CLI absent, env vars unset), automated Fixture S/H findings, exact `NOT_RUN`/`UNKNOWN` status for unavailable live native Antigravity discovery checks, and turnkey reproducible manual verification steps without promoting `compatibility.antigravity` to `RUNTIME_VERIFIED`.
3. `evals/reports/phase-3-behavioral-pilot-2026-12-03.md` (<200 lines, pure LF) documents the controlled fresh-context baseline-vs-with-skill preliminary behavioral pilot (6 isolated read-only subagent runs across verbatim scenario cases from `evals/scenarios/{project-ideation,fastapi,code-review}.json`, explicitly framed as prompt-supplied context rather than native discovery), records DeepSeek evaluation as `BLOCKED`/`NOT_RUN` with exact setup requirements, preserves `registry/skills.json` at `STATIC_VALIDATED` / `behavioralStatus: "NOT_RUN"`, and analyzes Phase 4–9 readiness impact.
4. Phase 3B non-blocking polish items (deterministic `id` sort in `registry/skills.json`, non-string `description` guard in `src/validator/frontmatter.mjs`, `Request` import in `skills/backend/fastapi/references/async-lifespan-and-db.md` with updated exact `totalReferenceBytes`) are cleanly applied, with zero Harness Core edits, zero remaining V1 bulk skills, zero installer code, and all mandatory Harness gates exiting 0.

## Planned Files
- `plans/phase-3c-pilot-and-runtime-validation.md`
- `registry/skills.json`
- `src/validator/frontmatter.mjs`
- `skills/backend/fastapi/references/async-lifespan-and-db.md`
- `tests/phase-3-fixtures.test.mjs`
- `evals/reports/phase-3-runtime-validation-2026-12-03.md`
- `evals/reports/phase-3-behavioral-pilot-2026-12-03.md`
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
