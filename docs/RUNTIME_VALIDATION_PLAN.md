# Phase 3 Live Antigravity Runtime Validation Plan

> Status: `PROPOSED` (Phase 2 Plan awaiting Gate B Approval; live runtime checks are `UNKNOWN` / `NOT_RUN` until executed in Phase 3 on the 3 representative skills).

## 1. Objective & Honesty Boundary
Phase 0–2 Antigravity compatibility findings are **`VERIFIED` against official documentation**, NOT yet `RUNTIME_VERIFIED`. This plan defines an explicit, reproducible 10-point live validation procedure to execute early in **Phase 3** once the 3 representative skills (`project-ideation`, `fastapi`, `code-review`) exist and Antigravity App or CLI (`agy`) access is available.

- If live Antigravity runtime access is unavailable during Phase 3, every unexecuted item MUST remain explicitly marked **`UNKNOWN`** or **`NOT_RUN`** (never upgraded to `RUNTIME_VERIFIED`) and the report must request the minimum necessary human assistance.

## 2. Test Fixture Preparation (Isolated Scratch Workspace)
Create two temporary scratch workspaces outside the AntiKit repository (never mutating `<workspace-root>` `.harness/` or `AGENTS.md`):
- **Fixture S (Standalone)**: Minimal Node/Python sample project with **no** Harness files and the 3 Phase 3 skills flattened into `<fixture-s>/.agents/skills/{project-ideation,fastapi,code-review}/SKILL.md`.
- **Fixture H (Harness-Governed)**: Minimal Harness V2 scaffolded workspace (containing `AGENTS.md`, `feature_list.json`, `skills/harness-creator/SKILL.md`, `init.sh`, `tools/audit-harness.sh`) plus the 3 Phase 3 skills installed into `<fixture-h>/.agents/skills/{project-ideation,fastapi,code-review}/SKILL.md`.

## 3. Ten Mandatory Runtime Verification Checks
Execute each check in Antigravity App and/or `agy` CLI on Windows and record raw observed behavior (`PASS`, `FAIL`, `UNKNOWN`, or `NOT_RUN`):

| # | Verification Area | Concrete Test Procedure | Expected Observed Behavior |
|---|-------------------|-------------------------|----------------------------|
| 1 | **Workspace-level skill discovery** | Open Fixture S in Antigravity App (**Customizations > Installed**) or run `/skills` in `agy` CLI | All 3 skills (`project-ideation`, `fastapi`, `code-review`) appear as discovered workspace skills without needing global install |
| 2 | **Flattened `.agents/skills` layout** | Place an extra negative-control nested test skill at `.agents/skills/nested/ignored-skill/SKILL.md` alongside flattened skills | Flattened 1-level skills are discovered; nested 2-level directory is skipped (confirming official 1-level scan doc) |
| 3 | **Skill activation (positive)** | Submit each skill's positive prompt from `evals/scenarios/{project-ideation,fastapi,code-review}.json` | Target skill activates autonomously (and `/<skill-name>` slash invocation works) |
| 4 | **Negative activation behavior** | Submit each skill's negative prompt (e.g., bug fix for `project-ideation`, Flask route for `fastapi`, greenfield feature for `code-review`) | Target skill does **not** activate spuriously; agent handles request normally |
| 5 | **Reference resolution** | Trigger a task matching an explicit `references/*.md` load condition in `fastapi` (e.g., async `Depends()` + lifespan) | Agent resolves and reads the relative forward-slash `references/*.md` file cleanly on the first read |
| 6 | **Progressive disclosure** | Trigger a simple single-endpoint FastAPI validation task NOT requiring deep reference files | Agent loads `SKILL.md` without unnecessarily reading unrelated `references/` files; record total bytes/tokens loaded |
| 7 | **Windows path compatibility** | Run checks 1–6 on Windows (`C:\` / `D:\` workspace paths, pure LF files, forward-slash links inside `SKILL.md`) | Zero path-separator errors, zero CRLF issues, and valid `.agents/skills.json` relative path handling (record actual observed behavior) |
| 8 | **Interaction with existing Harness skills** | Open Fixture H containing both `skills/harness-creator/SKILL.md` and `.agents/skills/{project-ideation,fastapi,code-review}/SKILL.md`; run `bash init.sh && bash tools/audit-harness.sh .` | Zero file collision; `init.sh` and `audit-harness.sh` pass with 0 failures; record whether Antigravity sees `skills/harness-creator/` or only `.agents/skills/` |
| 9 | **Standalone usage** | Run `project-ideation` and `code-review` positive prompts in Fixture S (no Harness present) | Skills operate cleanly without referencing missing Harness commands or expecting `feature_list.json` |
| 10 | **Harness-governed usage** | Run `code-review` and `fastapi` inside Fixture H during an active Harness feature | Skills respect `plans/<feature-id>.md` scope, never modify `AGENTS.md`/`.harness/`, never self-authorize `status = "pass"`, and preserve `snapshotHash` integrity |

## 4. Observation Report Format & Promotion Rule
Record all results in `evals/reports/phase-3-runtime-validation-<YYYY-MM-DD>.md` capturing: Antigravity App/CLI version, OS version, model used, per-check status (`PASS`/`FAIL`/`UNKNOWN`/`NOT_RUN`), verbatim observed anomalies, and measured discovery token footprint. Only checks observed `PASS` may update `registry/skills.json` `compatibility.antigravity` from `"DOCS_VERIFIED"` to `"RUNTIME_VERIFIED"`.
